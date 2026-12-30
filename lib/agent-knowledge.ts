import { PROJECTS_DATA } from "@/data/projects";
import { SKILLS_DATA } from "@/data/skills";
import { EXPERIENCE_DATA } from "@/data/experience";
import { AVAILABLE_SOCIAL_LINKS, CONTACT_INFO } from "@/data/contact";

export type AgentLens = "recruiter" | "judge" | "collaborator";

export interface AgentChatTurn {
  role: "user" | "assistant";
  text: string;
}

export const LENS_LABELS: Record<AgentLens, string> = {
  recruiter: "Recruiter",
  judge: "Judge",
  collaborator: "Collaborator",
};

export const LENS_PROMPTS: Record<AgentLens, string> = {
  recruiter:
    "LENS: RECRUITER — Focus on production readiness, frontend architecture (React, Next.js, TypeScript, Tailwind CSS), clean UI craft, engineering ownership, teamwork, and readiness for frontend/software engineering roles. Keep answers concise, factual, and scannable.",
  judge:
    "LENS: HACKATHON JUDGE — Highlight technical innovation, problem-solving architecture, algorithmic/AI/Web3 complexity (Askleya, RaktSetu ML + FEFO + Geospatial matching, Dead Man's Switch on Algorand), trade-offs, and verified prototype outcomes without inventing metrics.",
  collaborator:
    "LENS: COLLABORATOR — Emphasize community building (Debuggers United), open-source engineering mindset, design/product collaboration, emerging tech curiosity, and practical ways to team up on builds or student initiatives.",
};

function isExcludedOrganization(text: string): boolean {
  return /\blnc\b/i.test(text);
}

/**
 * Serializes portfolio data from `@/data/*` into a clean verified context string,
 * explicitly excluding any LNC / LNC Community entries.
 */
export function serializePortfolioContext(): string {
  const safeProjects = PROJECTS_DATA.filter(
    (p) => !isExcludedOrganization(`${p.title} ${p.shortDescription}`)
  );

  const projectLines = safeProjects
    .map((p) => {
      const features = p.keyFeatures.slice(0, 4).join("; ");
      return [
        `- [${p.number}] ${p.title} (${p.category} | ${p.statusBadge}${
          p.hackathonTrack ? ` | ${p.hackathonTrack}` : ""
        }${p.isConcept ? " | Architecture Concept" : ""})`,
        `  Summary: ${p.shortDescription}`,
        `  Key Features: ${features}`,
        `  Tech: ${p.technologies.join(", ")}`,
        p.githubUrl ? `  GitHub: ${p.githubUrl}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const frontendSkills = SKILLS_DATA.filter((s) => s.category === "frontend")
    .map((s) => s.name)
    .join(", ");
  const languageSkills = SKILLS_DATA.filter((s) => s.category === "languages")
    .map((s) => s.name)
    .join(", ");
  const toolSkills = SKILLS_DATA.filter((s) => s.category === "tools")
    .map((s) => s.name)
    .join(", ");

  // Explicitly exclude any LNC / LNC Community entries from serialized context
  const safeExperience = EXPERIENCE_DATA.filter(
    (item) =>
      !isExcludedOrganization(
        `${item.id} ${item.role} ${item.organization} ${item.description.join(" ")}`
      )
  );

  const experienceLines = safeExperience
    .map(
      (item, idx) =>
        `- 0${idx + 1}. ${item.role}${
          item.showOrgInTitle ? ` — ${item.organization}` : ""
        } (${item.category}): ${item.description.join(" ")}`
    )
    .join("\n");

  const verifiedSocials = AVAILABLE_SOCIAL_LINKS.map(
    (s) => `${s.name} (${s.href})`
  ).join(", ");

  const emailInfo =
    CONTACT_INFO.email.isVerified && CONTACT_INFO.email.address
      ? CONTACT_INFO.email.address
      : "Contact via the portfolio form or leave email in chat";

  return [
    `OWNER: ${CONTACT_INFO.name}`,
    `ROLE: ${CONTACT_INFO.role}`,
    `EDUCATION: Sister Nivedita University — B.Tech in Computer Science and Engineering (2nd Year Student)`,
    `LOCATION: ${CONTACT_INFO.location}`,
    `AVAILABILITY: ${CONTACT_INFO.availability}`,
    `EMAIL: ${emailInfo}`,
    `VERIFIED SOCIALS: ${verifiedSocials || "GitHub: https://github.com/mrrupam2005-cmd"}`,
    "",
    "PROJECTS:",
    projectLines,
    "",
    "SKILLS & TECHNOLOGIES:",
    `- Frontend Development: ${frontendSkills}`,
    `- Programming Languages: ${languageSkills}`,
    `- Tools & Ecosystem: ${toolSkills}`,
    "",
    "EXPERIENCE & COMMUNITY LEADERSHIP:",
    experienceLines,
  ].join("\n");
}

export function getSuggestedPrompts(
  lens: AgentLens,
  activeSection: string
): string[] {
  if (activeSection === "projects") {
    if (lens === "judge") {
      return [
        "Explain RaktSetu's ML & FEFO logic",
        "How does Dead Man's Switch work?",
        "ASKLEYA architecture highlights",
      ];
    }
    return [
      "Projects",
      "Experience & Events / Volunteering",
      "Skills",
      "Contact",
    ];
  }

  if (activeSection === "skills") {
    return [
      "Skills",
      "Projects",
      "Experience & Events / Volunteering",
      "Contact",
    ];
  }

  if (activeSection === "experience") {
    return [
      "Experience & Events / Volunteering",
      "Projects",
      "Skills",
      "Contact",
    ];
  }

  return [
    "Projects",
    "Experience & Events / Volunteering",
    "Skills",
    "Contact",
  ];
}

/**
 * Deterministic lens-aware fallback reply built cleanly from `@/data/*`
 * when `GEMINI_API_KEY` is absent or unavailable.
 */
export function generateAgentFallbackReply(
  messages: AgentChatTurn[],
  lens: AgentLens,
  activeSection: string
): string {
  const latestUserText =
    [...messages].reverse().find((m) => m.role === "user")?.text ?? "";
  const q = latestUserText.toLowerCase();

  const safeExperience = EXPERIENCE_DATA.filter(
    (item) =>
      !isExcludedOrganization(
        `${item.id} ${item.role} ${item.organization} ${item.description.join(" ")}`
      )
  );

  // Project-specific intents
  if (q.includes("askleya")) {
    const p = PROJECTS_DATA.find((item) => item.id === "askleya");
    if (p) {
      const lensPrefix =
        lens === "judge"
          ? "Hackathon Spotlight (Diversion 2K26): "
          : lens === "collaborator"
          ? "Open-source Healthcare Build: "
          : "Production UI Case Study: ";
      return `${lensPrefix}${p.title} — ${p.shortDescription}\n\nHighlights: ${p.keyFeatures
        .slice(0, 3)
        .join("; ")}.\nStack: ${p.technologies.join(", ")}.\nGitHub: ${p.githubUrl}`;
    }
  }

  if (q.includes("raktsetu") || q.includes("blood") || q.includes("fefo") || q.includes("random forest")) {
    const p = PROJECTS_DATA.find((item) => item.id === "raktsetu");
    if (p) {
      return `${p.title} (${p.statusBadge}) — ${p.shortDescription}\n\nCore modules: ${p.keyFeatures
        .slice(0, 3)
        .join("; ")}.\nStack: ${p.technologies.join(", ")}.`;
    }
  }

  if (q.includes("dead man") || q.includes("algorand") || q.includes("hacktropica")) {
    const p = PROJECTS_DATA.find((item) => item.id === "dead-mans-switch");
    if (p) {
      return `${p.title} (${p.hackathonTrack ?? p.statusBadge}) — ${p.shortDescription}\n\nArchitecture: ${p.keyFeatures
        .slice(0, 3)
        .join("; ")}.\nStack: ${p.technologies.join(", ")}.`;
    }
  }

  if (q.includes("medix")) {
    const p = PROJECTS_DATA.find((item) => item.id === "medix-ai");
    if (p) {
      return `${p.title} (${p.statusBadge}) — ${p.shortDescription}\n\nConcept scope: ${p.keyFeatures
        .slice(0, 3)
        .join("; ")}. Note: MEDIX AI is an architectural B2B product concept.`;
    }
  }

  if (q.includes("project") || q.includes("built") || q.includes("work") || q.includes("hackathon")) {
    const summary = PROJECTS_DATA.map(
      (p) => `• ${p.number} ${p.title} (${p.category}): ${p.tagline}`
    ).join("\n");
    return `Here are Rupam's ${PROJECTS_DATA.length} featured projects:\n\n${summary}\n\nAsk about any project by name for architecture details and tech stack.`;
  }

  if (
    q.includes("skill") ||
    q.includes("stack") ||
    q.includes("tech") ||
    q.includes("react") ||
    q.includes("next") ||
    q.includes("typescript") ||
    q.includes("language") ||
    q.includes("tool")
  ) {
    const frontend = SKILLS_DATA.filter((s) => s.category === "frontend")
      .map((s) => s.name)
      .join(", ");
    const langs = SKILLS_DATA.filter((s) => s.category === "languages")
      .map((s) => s.name)
      .join(", ");
    const tools = SKILLS_DATA.filter((s) => s.category === "tools")
      .map((s) => s.name)
      .join(", ");
    return `Rupam's core engineering toolkit:\n• Frontend: ${frontend}\n• Languages: ${langs}\n• Tools & Ecosystem: ${tools}`;
  }

  if (
    q.includes("community") ||
    q.includes("debuggers") ||
    q.includes("gemini") ||
    q.includes("hackquest") ||
    q.includes("unstop") ||
    q.includes("role") ||
    q.includes("leader") ||
    q.includes("experience")
  ) {
    const list = safeExperience
      .map(
        (e, i) =>
          `• 0${i + 1} ${e.role}${e.showOrgInTitle ? ` — ${e.organization}` : ""}: ${
            e.description[0]
          }`
      )
      .join("\n");
    return `Rupam leads and contributes to ${safeExperience.length} community initiatives:\n\n${list}`;
  }

  if (
    q.includes("education") ||
    q.includes("university") ||
    q.includes("college") ||
    q.includes("degree") ||
    q.includes("about") ||
    q.includes("who") ||
    q.includes("strength")
  ) {
    return `${CONTACT_INFO.name} is a ${CONTACT_INFO.role} and a 2nd Year B.Tech Computer Science & Engineering student at Sister Nivedita University (${CONTACT_INFO.location}). He specializes in React.js, Next.js, TypeScript, and Tailwind CSS while leading Debuggers United.`;
  }

  if (
    q.includes("contact") ||
    q.includes("email") ||
    q.includes("hire") ||
    q.includes("collaborate") ||
    q.includes("team") ||
    q.includes("github")
  ) {
    const githubUrl =
      AVAILABLE_SOCIAL_LINKS.find((s) => s.id === "github")?.href ??
      "https://github.com/mrrupam2005-cmd";
    return `You can connect with ${CONTACT_INFO.name} (${CONTACT_INFO.location}) via GitHub (${githubUrl}) or click "Email Rupam this chat" above to send him your contact info and chat summary.`;
  }

  const sectionHint = activeSection ? ` (currently viewing #${activeSection})` : "";
  return `Viewing in ${LENS_LABELS[lens]} mode${sectionHint}. Ask me about Rupam's projects (ASKLEYA, RaktSetu, Dead Man's Switch, MEDIX AI), frontend tech stack, education at Sister Nivedita University, or his ${safeExperience.length} community leadership roles!`;
}
