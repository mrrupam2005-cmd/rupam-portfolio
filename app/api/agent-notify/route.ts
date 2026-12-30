import { NextRequest, NextResponse } from "next/server";

interface AgentNotifyBody {
  sessionId?: string;
  visitorName?: string;
  visitorEmail?: string;
  activeSection?: string;
  lens?: string;
  transcriptSummary?: string;
  pageUrl?: string;
}

interface RateBucket {
  count: number;
  windowStart: number;
  lastSentAt: number;
}

// Per-session & IP in-memory rate-limit guard to prevent bot spam
const SESSION_RATE_LIMIT_MS = 10 * 60 * 1000; // 10-minute rolling window
const MIN_COOLDOWN_MS = 15 * 1000; // 15s minimum gap between identical-session alerts
const MAX_ALERTS_PER_SESSION = 2;

const rateStore = new Map<string, RateBucket>();

function pruneStaleBuckets(now: number) {
  if (rateStore.size < 200) return;
  for (const [key, bucket] of rateStore.entries()) {
    if (now - bucket.windowStart > SESSION_RATE_LIMIT_MS) {
      rateStore.delete(key);
    }
  }
}

function checkRateLimit(rateKey: string): { allowed: boolean; reason?: string } {
  const now = Date.now();
  pruneStaleBuckets(now);

  const existing = rateStore.get(rateKey);
  if (!existing || now - existing.windowStart > SESSION_RATE_LIMIT_MS) {
    rateStore.set(rateKey, { count: 1, windowStart: now, lastSentAt: now });
    return { allowed: true };
  }

  if (now - existing.lastSentAt < MIN_COOLDOWN_MS) {
    return {
      allowed: false,
      reason: "Please wait a few seconds before sending another alert.",
    };
  }

  if (existing.count >= MAX_ALERTS_PER_SESSION) {
    return {
      allowed: false,
      reason: "Session notification limit reached. Try again later.",
    };
  }

  existing.count += 1;
  existing.lastSentAt = now;
  return { allowed: true };
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AgentNotifyBody;

    const sessionId = clampString(body.sessionId, 100);
    const visitorName = clampString(body.visitorName, 120) || "Anonymous Visitor";
    const visitorEmail = clampString(body.visitorEmail, 160);
    const activeSection = clampString(body.activeSection, 60) || "home";
    const lens = clampString(body.lens, 40) || "recruiter";
    const transcriptSummary = clampString(body.transcriptSummary, 4000);
    const pageUrl = clampString(body.pageUrl, 300) || "Not provided";

    if (!sessionId) {
      return NextResponse.json(
        { ok: false, error: "A valid sessionId is required." },
        { status: 400 }
      );
    }

    if (!transcriptSummary && !visitorEmail) {
      return NextResponse.json(
        {
          ok: false,
          error: "Provide either transcriptSummary or visitorEmail.",
        },
        { status: 400 }
      );
    }

    if (visitorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail)) {
      return NextResponse.json(
        { ok: false, error: "Invalid visitorEmail format." },
        { status: 400 }
      );
    }

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rateCheck = checkRateLimit(`${sessionId}:${clientIp}`);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          rateLimited: true,
          error: rateCheck.reason,
        },
        { status: 429 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const ownerEmail = process.env.PORTFOLIO_OWNER_EMAIL?.trim();
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      "Rupam Portfolio Agent <onboarding@resend.dev>";

    if (!resendApiKey || !ownerEmail) {
      return NextResponse.json(
        {
          ok: false,
          delivered: false,
          configured: false,
          error:
            "Resend notification service is not configured yet (set RESEND_API_KEY and PORTFOLIO_OWNER_EMAIL).",
        },
        { status: 200 }
      );
    }

    const subject = visitorEmail
      ? `Portfolio AI Chat + Contact (${lens}) — ${visitorName}`
      : `Portfolio AI Digest (${lens} | #${activeSection}) — ${visitorName}`;

    const htmlBody = `
      <div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; background:#09090B; color:#FFFFFF; padding:24px; border:1px solid #27272A;">
        <h2 style="color:#FF6A00; margin:0 0 16px 0;">Portfolio AI Agent Notification</h2>
        <p style="margin:6px 0;"><strong>Session ID:</strong> ${escapeHtml(sessionId)}</p>
        <p style="margin:6px 0;"><strong>Visitor Name:</strong> ${escapeHtml(visitorName)}</p>
        <p style="margin:6px 0;"><strong>Visitor Email:</strong> ${escapeHtml(visitorEmail || "Not provided")}</p>
        <p style="margin:6px 0;"><strong>Lens Mode:</strong> ${escapeHtml(lens.toUpperCase())}</p>
        <p style="margin:6px 0;"><strong>Active Section:</strong> #${escapeHtml(activeSection)}</p>
        <p style="margin:6px 0;"><strong>Page URL:</strong> ${escapeHtml(pageUrl)}</p>
        <div style="margin-top:16px; padding:12px; background:#111114; border:1px solid #27272A; white-space:pre-wrap; line-height:1.5;">
          <strong style="color:#FF6A00;">Transcript Summary:</strong><br/>${escapeHtml(
            transcriptSummary || "Visitor submitted contact details without extra notes."
          )}
        </div>
      </div>
    `;

    const textBody = [
      "Portfolio AI Agent Notification",
      `Session ID: ${sessionId}`,
      `Visitor Name: ${visitorName}`,
      `Visitor Email: ${visitorEmail || "Not provided"}`,
      `Lens Mode: ${lens}`,
      `Active Section: #${activeSection}`,
      `Page URL: ${pageUrl}`,
      "",
      "Transcript Summary:",
      transcriptSummary || "Visitor submitted contact details without extra notes.",
    ].join("\n");

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        ...(visitorEmail ? { reply_to: visitorEmail } : {}),
        subject,
        html: htmlBody,
        text: textBody,
      }),
      signal: AbortSignal.timeout(7000),
    });

    if (!resendRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          delivered: false,
          configured: true,
          error: `Resend API returned status ${resendRes.status}.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { ok: true, delivered: true, configured: true },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
