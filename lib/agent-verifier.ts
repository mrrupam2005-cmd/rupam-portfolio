import { AgentChatTurn, AgentLens } from "@/lib/agent-knowledge";
import {
  AgentIntent,
  IntentClassification,
  buildDirectIntentReply,
} from "@/lib/agent-router";
import { SocialKnowledgeSnapshot } from "@/lib/social-sources";

export type { AgentIntent, IntentClassification };

export interface SourceCitation {
  id: string;
  label: string;
  type: "github" | "profile" | "project" | "skills" | "experience";
  url?: string;
}

export interface RetrievedSource extends SourceCitation {
  content: string;
  score: number;
}

export interface VerificationResult {
  verifiedReply: string;
  citations: SourceCitation[];
}

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "that",
  "this",
  "what",
  "does",
  "have",
  "from",
  "about",
  "tell",
  "rupam",
  "mandal",
  "his",
  "your",
  "are",
  "can",
  "you",
  "how",
  "who",
  "any",
  "into",
  "using",
  "more",
  "please",
  "show",
  "first",
  "second",
  "third",
  "fourth",
  "one",
  "like",
  "want",
  "know",
  "would",
  "name",
  "favorite",
  "or",
]);

const SHORT_TECH_TOKENS = new Set([
  "c",
  "ai",
  "ml",
  "ui",
  "ux",
  "js",
  "ts",
  "go",
  "3d",
  "cv",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]+/g, " ")
    .split(/\s+/)
    .filter(
      (tok) =>
        (tok.length >= 3 || SHORT_TECH_TOKENS.has(tok)) && !STOP_WORDS.has(tok)
    );
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function scoreMatch(tokens: string[], haystack: string, keywords: string[] = []): number {
  if (tokens.length === 0) return 0;
  let score = 0;
  for (const tok of tokens) {
    const wordRegex = new RegExp(`\\b${escapeRegExp(tok)}\\b`, "i");
    if (keywords.some((k) => wordRegex.test(k))) {
      score += 4;
    }
    if (wordRegex.test(haystack)) {
      score += 2;
    }
  }
  return score;
}

function isDirectIntent(intent: AgentIntent): boolean {
  return intent === "greeting" || intent === "smalltalk" || intent === "about_check";
}

/**
 * Retrieves ONLY tightly relevant sources based on classified intent & entities.
 */
export function retrieveRelevantSources(
  query: string,
  snapshot: SocialKnowledgeSnapshot,
  activeSection = "home",
  intentInfo?: IntentClassification
): RetrievedSource[] {
  if (intentInfo && isDirectIntent(intentInfo.intent)) {
    return [];
  }

  const effectiveQuery = intentInfo?.resolvedQuery || query;
  const tokens = tokenize(effectiveQuery);
  const entityKeys = intentInfo?.matchedEntityKeys ?? [];
  const candidates: RetrievedSource[] = [];

  if (snapshot.githubProfile) {
    const gp = snapshot.githubProfile;
    const content = [
      `GitHub Profile (@${gp.username})`,
      `Name: ${gp.name}`,
      gp.bio ? `Bio: ${gp.bio}` : "",
      gp.location ? `Location: ${gp.location}` : "",
      `Public Repositories: ${gp.publicRepos}`,
      `Profile URL: ${gp.profileUrl}`,
    ]
      .filter(Boolean)
      .join("\n");

    const score = scoreMatch(tokens, content, [
      "github",
      "profile",
      gp.username.toLowerCase(),
    ]);
    candidates.push({
      id: `github-profile-${gp.username}`,
      label: `GitHub: @${gp.username}`,
      type: "github",
      url: gp.profileUrl,
      content,
      score,
    });
  }

  for (const repo of snapshot.repos) {
    const repoId = `github-repo-${repo.name}`;
    const content = [
      `Repository: ${repo.name}`,
      `URL: ${repo.htmlUrl}`,
      repo.description ? `Description: ${repo.description}` : "",
      `Primary Language: ${repo.language}`,
      repo.topics.length > 0 ? `Topics: ${repo.topics.join(", ")}` : "",
      `Updated: ${repo.updatedAt.slice(0, 10)}`,
      repo.homepage ? `Homepage: ${repo.homepage}` : "",
      repo.readmeExcerpt ? `README Excerpt:\n${repo.readmeExcerpt}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    let score = scoreMatch(tokens, content, [
      repo.name.toLowerCase(),
      repo.language.toLowerCase(),
      ...repo.topics.map((t) => t.toLowerCase()),
    ]);

    if (
      entityKeys.includes(repoId) ||
      (entityKeys.includes("askleya") && /askleya/i.test(repo.name))
    ) {
      score += 20;
    }

    candidates.push({
      id: repoId,
      label: `GitHub: ${repo.name}`,
      type: "github",
      url: repo.htmlUrl,
      content,
      score,
    });
  }

  for (const block of snapshot.localSources) {
    const mappedType: SourceCitation["type"] =
      block.category === "project"
        ? "project"
        : block.category === "skills"
        ? "skills"
        : block.category === "experience"
        ? "experience"
        : "profile";

    let score = scoreMatch(tokens, block.markdown, block.keywords);

    for (const key of entityKeys) {
      if (
        block.id === key ||
        block.id === `project-${key}` ||
        block.id === `experience-${key}` ||
        (key === "all-experience" && block.category === "experience")
      ) {
        score += 25;
      }
    }

    if (intentInfo?.intent === "broad_overview" && block.category === "project") {
      score += 10;
    }

    if (
      score > 0 &&
      ((activeSection === "projects" && block.category === "project") ||
        (activeSection === "skills" && block.category === "skills") ||
        (activeSection === "experience" && block.category === "experience"))
    ) {
      score += 1;
    }

    candidates.push({
      id: block.id,
      label: block.label,
      type: mappedType,
      url: block.url,
      content: block.markdown,
      score,
    });
  }

  const sorted = candidates
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);

  if (intentInfo?.intent === "specific_entity") {
    const limit = entityKeys.includes("all-experience") ? 4 : 2;
    const strictEntityMatches = sorted.filter((c) => c.score >= 20);
    return (strictEntityMatches.length > 0 ? strictEntityMatches : sorted).slice(
      0,
      limit
    );
  }

  if (intentInfo?.intent === "broad_overview") {
    return sorted.slice(0, 5);
  }

  return sorted.slice(0, 3);
}

function enforceWordBudget(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  return `${words.slice(0, maxWords).join(" ").replace(/[.,;:!?-]*$/, "")}...`;
}

/**
 * Fast verification & grounding pass:
 * - Strips any excluded mentions (LNC).
 * - Cross-checks URLs against verified snapshot URLs.
 * - Suppresses citations on greeting, smalltalk, and about_check intents.
 */
export function verifyGroundedResponse(
  draftReply: string,
  retrievedSources: RetrievedSource[],
  snapshot: SocialKnowledgeSnapshot,
  intentInfo?: IntentClassification
): VerificationResult {
  const intent = intentInfo?.intent ?? "question";

  const sanitizedLines = draftReply
    .split(/\r?\n/)
    .filter((line) => !/\blnc\b/i.test(line));
  let verifiedReply = sanitizedLines.join("\n").trim();

  const allowedUrls = new Set<string>();
  if (snapshot.githubProfile?.profileUrl) {
    allowedUrls.add(snapshot.githubProfile.profileUrl.toLowerCase());
  }
  for (const r of snapshot.repos) {
    allowedUrls.add(r.htmlUrl.toLowerCase());
    if (r.homepage) allowedUrls.add(r.homepage.toLowerCase());
  }
  for (const b of snapshot.localSources) {
    if (b.url) allowedUrls.add(b.url.toLowerCase());
  }

  const urlRegex = /https?:\/\/[^\s)>\]]+/gi;
  verifiedReply = verifiedReply.replace(urlRegex, (foundUrl) => {
    const clean = foundUrl.replace(/[.,;!?]+$/, "");
    const lower = clean.toLowerCase();
    for (const allowed of allowedUrls) {
      if (lower.startsWith(allowed) || allowed.startsWith(lower)) {
        return foundUrl;
      }
    }
    return "[unverified link removed]";
  });

  if (isDirectIntent(intent)) {
    verifiedReply = enforceWordBudget(verifiedReply, 40);
    return { verifiedReply, citations: [] };
  }

  if (!intentInfo?.isDeepDive) {
    verifiedReply = enforceWordBudget(verifiedReply, 150);
  }

  const citations: SourceCitation[] = retrievedSources.slice(0, 4).map((src) => ({
    id: src.id,
    label: src.label,
    type: src.type,
    url: src.url,
  }));

  return {
    verifiedReply,
    citations,
  };
}

/**
 * Grounded fallback response when `GEMINI_API_KEY` is missing or unavailable.
 */
export function buildGroundedFallbackReply(
  messages: AgentChatTurn[],
  lens: AgentLens,
  activeSection: string,
  retrievedSources: RetrievedSource[],
  snapshot: SocialKnowledgeSnapshot,
  intentInfo: IntentClassification
): VerificationResult {
  const latestQuery =
    [...messages].reverse().find((m) => m.role === "user")?.text ?? "";

  if (
    intentInfo.intent === "greeting" ||
    intentInfo.intent === "smalltalk" ||
    intentInfo.intent === "about_check"
  ) {
    const reply = buildDirectIntentReply(
      intentInfo.intent,
      intentInfo.language,
      latestQuery
    );
    return { verifiedReply: reply, citations: [] };
  }

  if (/\b(gpa|cgpa|percentage|phone|salary|age|birth)\b/i.test(latestQuery)) {
    return verifyGroundedResponse(
      "That specific detail is not verified in Rupam's GitHub or LinkedIn/Profile sources.",
      [],
      snapshot,
      intentInfo
    );
  }

  if (intentInfo.intent === "broad_overview") {
    const projectBlocks = snapshot.localSources.filter(
      (b) => b.category === "project"
    );
    const bullets = projectBlocks.slice(0, 4).map((b) => {
      const taglineLine =
        b.markdown.split("\n").find((l) => l.includes("Tagline:")) ?? "";
      const tagline = taglineLine.replace(/^- \*\*Tagline:\*\*\s*/, "").trim();
      const title = b.label.replace(/^(Project|Case Study):\s*/i, "");
      return `• ${title}${tagline ? ` — ${tagline}` : ""}`;
    });

    const draft = [
      "Here is a concise index of Rupam's featured projects:",
      ...bullets,
      "Which one would you like me to expand?",
    ].join("\n");

    return verifyGroundedResponse(draft, retrievedSources, snapshot, intentInfo);
  }

  if (retrievedSources.length === 0) {
    return verifyGroundedResponse(
      `I don't have verified information on that in Rupam's portfolio sources (currently on #${activeSection}). You can reach him via the Contact section or click "Email Rupam this chat" above to ask directly.`,
      [],
      snapshot,
      intentInfo
    );
  }

  const queryTokens = tokenize(latestQuery);
  const maxItems = intentInfo.matchedEntityKeys.includes("all-experience")
    ? 4
    : 2;

  const lines = retrievedSources.slice(0, maxItems).map((src) => {
    const rawLines = src.content
      .split("\n")
      .filter((l) => l.trim().length > 0 && !l.startsWith("#"));
    const prioritized = [...rawLines].sort((a, b) => {
      const aMatch =
        (/\b(stack|tech|language)\b/i.test(latestQuery) && /tech|language/i.test(a)
          ? 3
          : 0) + queryTokens.filter((t) => a.toLowerCase().includes(t)).length;
      const bMatch =
        (/\b(stack|tech|language)\b/i.test(latestQuery) && /tech|language/i.test(b)
          ? 3
          : 0) + queryTokens.filter((t) => b.toLowerCase().includes(t)).length;
      return bMatch - aMatch;
    });
    const cleanBody = prioritized
      .slice(0, intentInfo.isDeepDive ? 6 : 3)
      .join(" · ");
    return `[${src.label}]: ${cleanBody}`;
  });

  const lensTag =
    lens === "judge"
      ? "Technical Focus"
      : lens === "collaborator"
      ? "Collaboration Note"
      : "Profile Summary";

  const draft = `${lensTag}:\n${lines.join("\n")}`;
  return verifyGroundedResponse(draft, retrievedSources, snapshot, intentInfo);
}
