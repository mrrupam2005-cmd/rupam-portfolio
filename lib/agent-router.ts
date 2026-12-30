import type { AgentChatTurn, AgentLens } from "@/lib/agent-knowledge";
import type { SocialKnowledgeSnapshot } from "@/lib/social-sources";

export type AgentIntent =
  | "greeting"
  | "smalltalk"
  | "about_check"
  | "specific_entity"
  | "broad_overview"
  | "question";

export interface IntentClassification {
  intent: AgentIntent;
  language: "en" | "bn";
  isDeepDive: boolean;
  resolvedQuery: string;
  matchedEntityKeys: string[];
  suggestedPrompts: string[];
}

export const DEFAULT_QUICK_CHIPS: string[] = [
  "Projects",
  "Experience & Events / Volunteering",
  "Skills",
  "Contact",
];

const GREETING_REGEX =
  /^(hi+|hello+|hey+|heyy+|yo+|hlo|namaste|nomoshkar|hi\s+there|hey\s+there|hello\s+there|হ্যালো|হাই|নমস্কার|সালাম)[!.,?\s]*$/i;

const SMALLTALK_REGEX =
  /^(how\s+(are|r)\s+(you|u)(\s+doing)?|hru|how'?s\s+it\s+going|what'?s\s+up|sup|good\s+(morning|afternoon|evening)|gm|thanks?|thank\s+you|thx|ty|dhanyabad|ধন্যবাদ|who\s+are\s+you|what\s+are\s+you|can\s+you\s+help|help(\s+me)?|ok|okay|cool|nice|great|awesome)[!.,?\s]*$/i;

const ABOUT_CHECK_REGEX =
  /^(do\s+you\s+know(\s+about)?\s+(him|her|rupam(\s+mandal)?|somya|this\s+developer|the\s+developer|owner)|tell\s+me\s+about\s+(him|rupam(\s+mandal)?|somya)|who\s+is\s+(he|rupam(\s+mandal)?)|about\s+(him|rupam(\s+mandal)?))[!.,?\s]*$/i;

const BROAD_OVERVIEW_REGEX =
  /^(projects|all\s+projects|featured\s+projects|show\s+(all\s+)?projects|list\s+projects|what\s+projects|summary|overview|portfolio\s+overview|everything\s+he\s+built|all\s+work)[!.,?\s]*$/i;

const DEEP_DIVE_REGEX =
  /\b(deep\s+dive|in\s+detail|detailed|full\s+architecture|walkthrough|explain\s+everything|comprehensive)\b/i;

const BENGALI_REGEX = /[\u0980-\u09FF]|\b(bengali|bangla)\b/i;

export function detectEntitiesInText(
  text: string,
  snapshot: SocialKnowledgeSnapshot
): string[] {
  const lower = text.toLowerCase();
  const hits: string[] = [];

  if (/\baskleya\b/.test(lower)) hits.push("askleya");
  if (/\braktsetu\b|\bblood\b|\bfefo\b|\brandom\s+forest\b/.test(lower)) {
    hits.push("raktsetu");
  }
  if (/\bdead\s*man'?s?\s*switch\b|\balgorand\b|\bhacktropica\b/.test(lower)) {
    hits.push("dead-mans-switch");
  }
  if (/\bmedix\b/.test(lower)) hits.push("medix-ai");

  if (/\b(experience|events|volunteering|community|leadership)\b/.test(lower)) {
    hits.push("all-experience");
  }
  if (/\bdebuggers\s*united\b/.test(lower)) hits.push("debuggers-united");
  if (/\bgemini\b.*\bambassador\b|\bambassador\b/.test(lower)) {
    hits.push("gemini-student-ambassador");
  }
  if (/\bhackquest\b|\bweb3\b/.test(lower)) hits.push("hackquest-advocate");
  if (/\bunstop\b/.test(lower)) hits.push("unstop-campus-champion");

  if (
    /\beducation\b|\buniversity\b|\bcollege\b|\bsnu\b|\bnivedita\b|\bb\.?tech\b|\bcse\b/.test(
      lower
    )
  ) {
    hits.push("profile-education");
  }
  if (
    /\b(tech\s*stack|skills?|languages?|tools?|frameworks?|react|next\.?js|typescript|tailwind|python|java)\b/.test(
      lower
    )
  ) {
    hits.push("profile-skills-stack");
  }
  if (/\b(contact|email|location|kolkata|availability|hire)\b/.test(lower)) {
    hits.push("profile-contact");
  }
  if (/\b(linkedin|his\s+bio|about\s+rupam|about\s+him)\b/.test(lower)) {
    hits.push("profile-linkedin-summary");
  }

  for (const repo of snapshot.repos) {
    if (lower.includes(repo.name.toLowerCase())) {
      hits.push(`github-repo-${repo.name}`);
    }
  }

  return Array.from(new Set(hits));
}

function resolveFollowUpEntity(
  latestQuery: string,
  recentMessages: AgentChatTurn[],
  snapshot: SocialKnowledgeSnapshot
): string[] {
  const lower = latestQuery.toLowerCase();
  if (/\b(first\s+one|1st\s+one|#?0?1)\b/.test(lower)) return ["askleya"];
  if (/\b(second\s+one|2nd\s+one|#?0?2)\b/.test(lower)) return ["raktsetu"];
  if (/\b(third\s+one|3rd\s+one|#?0?3)\b/.test(lower)) return ["dead-mans-switch"];
  if (/\b(fourth\s+one|4th\s+one|#?0?4)\b/.test(lower)) return ["medix-ai"];

  const isFollowUp =
    /\b(it|its|that\s+one|more\s+about|tech\s+stack\??|repo\??|github\s+link\??|features\??|details\??)\b/.test(
      lower
    ) && lower.split(/\s+/).length <= 8;

  if (!isFollowUp) return [];

  for (let i = recentMessages.length - 2; i >= 0; i--) {
    const entities = detectEntitiesInText(recentMessages[i].text, snapshot);
    if (entities.length > 0) {
      return entities.slice(0, 1);
    }
  }

  return [];
}

/**
 * Classifies visitor intent cleanly BEFORE retrieval/LLM generation.
 */
export function classifyAgentIntent(
  messages: AgentChatTurn[],
  snapshot: SocialKnowledgeSnapshot,
  lens: AgentLens
): IntentClassification {
  const recent = messages.slice(-6);
  const latest =
    [...recent].reverse().find((m) => m.role === "user")?.text.trim() ?? "";

  const language: "en" | "bn" = BENGALI_REGEX.test(latest) ? "bn" : "en";
  const isDeepDive = DEEP_DIVE_REGEX.test(latest);

  if (!latest || GREETING_REGEX.test(latest)) {
    return {
      intent: "greeting",
      language,
      isDeepDive: false,
      resolvedQuery: latest,
      matchedEntityKeys: [],
      suggestedPrompts: DEFAULT_QUICK_CHIPS,
    };
  }

  if (SMALLTALK_REGEX.test(latest)) {
    return {
      intent: "smalltalk",
      language,
      isDeepDive: false,
      resolvedQuery: latest,
      matchedEntityKeys: [],
      suggestedPrompts: DEFAULT_QUICK_CHIPS,
    };
  }

  if (ABOUT_CHECK_REGEX.test(latest)) {
    return {
      intent: "about_check",
      language,
      isDeepDive: false,
      resolvedQuery: latest,
      matchedEntityKeys: [],
      suggestedPrompts: DEFAULT_QUICK_CHIPS,
    };
  }

  const directEntities = detectEntitiesInText(latest, snapshot);
  const followUpEntities = resolveFollowUpEntity(latest, recent, snapshot);
  const isShortPronounFollowUp =
    followUpEntities.length > 0 && latest.split(/\s+/).length <= 5;
  const matchedEntityKeys =
    directEntities.length > 0 && !isShortPronounFollowUp
      ? directEntities
      : followUpEntities.length > 0
      ? followUpEntities
      : directEntities;

  if (BROAD_OVERVIEW_REGEX.test(latest) && matchedEntityKeys.length === 0) {
    return {
      intent: "broad_overview",
      language,
      isDeepDive,
      resolvedQuery: latest,
      matchedEntityKeys: [],
      suggestedPrompts: [
        "Tell me more about Askleya",
        "How does RaktSetu work?",
        "Explain Dead Man's Switch",
      ],
    };
  }

  if (matchedEntityKeys.length > 0) {
    const resolvedQuery =
      followUpEntities.length > 0
        ? `${latest} ${followUpEntities.join(" ")}`
        : latest;

    const firstEntity = matchedEntityKeys[0];
    const entityPrompts =
      firstEntity === "askleya"
        ? ["Askleya tech stack?", "Askleya GitHub repo", "Projects"]
        : firstEntity === "raktsetu"
        ? ["Random Forest & FEFO?", "RaktSetu stack?", "Projects"]
        : firstEntity === "dead-mans-switch"
        ? ["How Algorand is used?", "Smart contract flow?", "Projects"]
        : DEFAULT_QUICK_CHIPS;

    return {
      intent: "specific_entity",
      language,
      isDeepDive,
      resolvedQuery,
      matchedEntityKeys,
      suggestedPrompts: entityPrompts,
    };
  }

  return {
    intent: "question",
    language,
    isDeepDive,
    resolvedQuery: latest,
    matchedEntityKeys: [],
    suggestedPrompts:
      lens === "judge"
        ? ["Askleya", "RaktSetu", "Dead Man's Switch", "Skills"]
        : DEFAULT_QUICK_CHIPS,
  };
}

/**
 * Crisp direct replies for greeting, smalltalk, and about_check without dumping projects/bio.
 */
export function buildDirectIntentReply(
  intent: "greeting" | "smalltalk" | "about_check",
  language: "en" | "bn",
  latestText: string
): string {
  if (intent === "about_check") {
    return language === "bn"
      ? "হ্যাঁ, আমি রুপম মণ্ডল সম্পর্কে জানি।"
      : "Yes, I know about Rupam Mandal.";
  }

  if (intent === "greeting") {
    return language === "bn"
      ? "নমস্কার! রুপম মণ্ডলের পোর্টফোলিওতে স্বাগতম। কী জানতে চান?"
      : "Hi! Welcome to Rupam Mandal's portfolio. How can I help you today?";
  }

  const lower = latestText.toLowerCase();

  if (/how\s+(are|r)\s+(you|u)|hru|how'?s\s+it\s+going|what'?s\s+up|sup/.test(lower)) {
    return "I'm doing well! How can I help you with Rupam's portfolio?";
  }
  if (/good\s+morning|gm/.test(lower)) {
    return "Good morning! How can I help you with Rupam's portfolio?";
  }
  if (/good\s+afternoon/.test(lower)) {
    return "Good afternoon! How can I help you with Rupam's portfolio?";
  }
  if (/good\s+evening/.test(lower)) {
    return "Good evening! How can I help you with Rupam's portfolio?";
  }
  if (/thank|thx|ty|dhanyabad|ধন্যবাদ/.test(lower)) {
    return language === "bn"
      ? "স্বাগতম! রুপমের পোর্টফোলিও নিয়ে আর কী সাহায্য করতে পারি?"
      : "You're welcome! Let me know what else you'd like to explore in Rupam's portfolio.";
  }
  if (/who\s+are\s+you|what\s+are\s+you/.test(lower)) {
    return "I'm Rupam's portfolio assistant. What would you like to explore?";
  }

  return "Happy to help! What would you like to know about Rupam's portfolio?";
}
