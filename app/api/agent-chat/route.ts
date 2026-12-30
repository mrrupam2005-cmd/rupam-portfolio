import { NextRequest } from "next/server";
import { AgentChatTurn, AgentLens, LENS_PROMPTS } from "@/lib/agent-knowledge";
import {
  buildDirectIntentReply,
  classifyAgentIntent,
} from "@/lib/agent-router";
import { getSocialSnapshot } from "@/lib/social-sources";
import {
  buildGroundedFallbackReply,
  retrieveRelevantSources,
  verifyGroundedResponse,
} from "@/lib/agent-verifier";

interface VisitorMeta {
  visitorName?: string;
  visitorEmail?: string;
}

interface AgentChatRequestBody {
  messages?: AgentChatTurn[];
  lens?: AgentLens;
  activeSection?: string;
  sessionId?: string;
  visitorMeta?: VisitorMeta;
}

const VALID_LENSES = new Set<AgentLens>(["recruiter", "judge", "collaborator"]);

function evaluateShouldNotify(
  messages: AgentChatTurn[],
  visitorMeta?: VisitorMeta
): boolean {
  const userMessages = messages.filter((m) => m.role === "user");
  if (visitorMeta?.visitorEmail && visitorMeta.visitorEmail.trim().length > 0) {
    return true;
  }
  if (userMessages.length >= 2) {
    return true;
  }
  const latest = userMessages[userMessages.length - 1]?.text.toLowerCase() ?? "";
  return /\b(hire|contact|email|interview|collaborate|reach out|role|opportunity)\b/.test(
    latest
  );
}

function encodeSseEvent(event: string, data: unknown): Uint8Array {
  return new TextEncoder().encode(
    `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
  );
}

export async function POST(req: NextRequest) {
  let activeLens: AgentLens = "recruiter";
  let activeSection = "home";
  let messages: AgentChatTurn[] = [];
  let visitorMeta: VisitorMeta | undefined;

  try {
    const body = (await req.json()) as AgentChatRequestBody;
    if (body.lens && VALID_LENSES.has(body.lens)) {
      activeLens = body.lens;
    }
    if (typeof body.activeSection === "string" && body.activeSection.trim()) {
      activeSection = body.activeSection.trim().replace(/^#/, "").slice(0, 40);
    }
    if (Array.isArray(body.messages)) {
      messages = body.messages
        .filter(
          (m): m is AgentChatTurn =>
            Boolean(m) &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.text === "string" &&
            m.text.trim().length > 0
        )
        .slice(-6);
    }
    visitorMeta = body.visitorMeta;
  } catch {
    // Keep safe defaults
  }

  const recentMessages = messages.slice(-6);
  const latestUserQuestion =
    [...recentMessages].reverse().find((m) => m.role === "user")?.text ?? "";

  const snapshot = await getSocialSnapshot();
  const intentInfo = classifyAgentIntent(recentMessages, snapshot, activeLens);

  const isDirectConversation =
    intentInfo.intent === "greeting" ||
    intentInfo.intent === "smalltalk" ||
    intentInfo.intent === "about_check";

  const retrievedSources = isDirectConversation
    ? []
    : retrieveRelevantSources(
        latestUserQuestion,
        snapshot,
        activeSection,
        intentInfo
      );

  const shouldNotify = isDirectConversation
    ? false
    : evaluateShouldNotify(recentMessages, visitorMeta);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encodeSseEvent(event, data));
      };

      try {
        const initialCitations = isDirectConversation
          ? []
          : retrievedSources.slice(0, 4).map((s) => ({
              id: s.id,
              label: s.label,
              type: s.type,
              url: s.url,
            }));

        send("meta", {
          intent: intentInfo.intent,
          citations: initialCitations,
          suggestedPrompts: intentInfo.suggestedPrompts,
          shouldNotify,
          githubSynced: snapshot.githubSynced,
          githubUsername: snapshot.githubUsername,
          repoCount: snapshot.repos.length,
          syncedAt: snapshot.syncedAt,
          cacheSource: snapshot.cacheSource,
        });

        // 1. Direct guard for greeting, smalltalk, and about_check (zero project/bio dump, zero citations)
        if (
          intentInfo.intent === "greeting" ||
          intentInfo.intent === "smalltalk" ||
          intentInfo.intent === "about_check"
        ) {
          const reply = buildDirectIntentReply(
            intentInfo.intent,
            intentInfo.language,
            latestUserQuestion
          );
          const chunks = reply.split(/(\s+)/);
          for (let i = 0; i < chunks.length; i += 4) {
            const delta = chunks.slice(i, i + 4).join("");
            if (delta) send("token", { delta });
          }
          send("verification", {
            verifiedReply: reply,
            citations: [],
            mode: "intent-guard",
          });
          send("done", {});
          return;
        }

        // 2. Grounded LLM Generation with strict prompt & output budget
        const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
        let streamedText = "";
        let usedGeminiStream = false;

        if (geminiApiKey && recentMessages.length > 0) {
          try {
            const formattedSources = retrievedSources
              .map(
                (src) =>
                  `[SOURCE: ${src.label}${src.url ? ` | ${src.url}` : ""}]\n${src.content}`
              )
              .join("\n\n---\n\n");

            const wordBudgetRule = intentInfo.isDeepDive
              ? "The visitor asked for a deep dive; keep your structured explanation focused and concise."
              : "STRICT OUTPUT BUDGET: Keep your answer concise (under 120-150 words).";

            const intentInstruction =
              intentInfo.intent === "broad_overview"
                ? "INTENT = BROAD OVERVIEW: Return a crisp 3-5 bullet index (Name — 1-line summary) first, then ask which single item they want expanded."
                : intentInfo.intent === "specific_entity"
                ? "INTENT = SPECIFIC ENTITY: Answer ONLY about the requested project/entity. Do NOT list other projects or unrelated sections."
                : "INTENT = TARGETED QUESTION: Answer ONLY what was asked using the retrieved sources.";

            const systemInstruction = [
              "You are Rupam Mandal's concise, grounded AI Portfolio Assistant.",
              LENS_PROMPTS[activeLens],
              `ACTIVE SECTION: #${activeSection}`,
              `LANGUAGE: Reply in ${
                intentInfo.language === "bn" ? "Bengali" : "English"
              } matching the visitor's message.`,
              intentInstruction,
              wordBudgetRule,
              "STRICT RULES:",
              "- Use ONLY facts present in the retrieved sources below.",
              "- If a detail is missing from the retrieved sources, say briefly that it is not verified in GitHub/profile sources instead of guessing.",
              "- Never mention or reference LNC or LNC Community.",
              "- Cite factual claims briefly using source tags (e.g., [GitHub: repo-name]).",
              "",
              "RETRIEVED SOURCES:",
              formattedSources ||
                "No matching repository/profile source found for this specific query.",
            ].join("\n");

            const geminiContents = recentMessages.map((m) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.text.slice(0, 1400) }],
            }));

            const geminiRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${encodeURIComponent(
                geminiApiKey
              )}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  systemInstruction: { parts: [{ text: systemInstruction }] },
                  contents: geminiContents,
                  generationConfig: {
                    temperature: 0.2,
                    maxOutputTokens: intentInfo.isDeepDive ? 420 : 240,
                  },
                }),
                signal: AbortSignal.timeout(12000),
              }
            );

            if (geminiRes.ok && geminiRes.body) {
              usedGeminiStream = true;
              const reader = geminiRes.body.getReader();
              const decoder = new TextDecoder();
              let buffer = "";

              while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";

                for (const rawLine of lines) {
                  const line = rawLine.trim();
                  if (!line.startsWith("data:")) continue;
                  const jsonStr = line.slice(5).trim();
                  if (!jsonStr || jsonStr === "[DONE]") continue;
                  try {
                    const chunk = JSON.parse(jsonStr) as {
                      candidates?: Array<{
                        content?: { parts?: Array<{ text?: string }> };
                      }>;
                    };
                    const delta =
                      chunk.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
                    if (delta) {
                      streamedText += delta;
                      send("token", { delta });
                    }
                  } catch {
                    // Ignore partial JSON lines
                  }
                }
              }
            }
          } catch {
            usedGeminiStream = false;
          }
        }

        // 3. Verification Pass or Grounded Local Fallback
        if (!usedGeminiStream || !streamedText.trim()) {
          const fallback = buildGroundedFallbackReply(
            recentMessages,
            activeLens,
            activeSection,
            retrievedSources,
            snapshot,
            intentInfo
          );

          const words = fallback.verifiedReply.split(/(\s+)/);
          for (let i = 0; i < words.length; i += 4) {
            const delta = words.slice(i, i + 4).join("");
            if (delta) send("token", { delta });
          }

          send("verification", {
            verifiedReply: fallback.verifiedReply,
            citations: fallback.citations,
            mode: "grounded-fallback",
          });
        } else {
          const verified = verifyGroundedResponse(
            streamedText,
            retrievedSources,
            snapshot,
            intentInfo
          );
          send("verification", {
            verifiedReply: verified.verifiedReply,
            citations: verified.citations,
            mode: "gemini-grounded",
          });
        }

        send("done", {});
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
