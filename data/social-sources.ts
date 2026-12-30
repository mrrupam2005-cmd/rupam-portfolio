import { CONTACT_INFO, AVAILABLE_SOCIAL_LINKS } from "@/data/contact";
import { EXPERIENCE_DATA } from "@/data/experience";
import { PROJECTS_DATA } from "@/data/projects";
import { SKILLS_DATA } from "@/data/skills";

export interface CuratedSourceBlock {
  id: string;
  label: string;
  category: "linkedin" | "education" | "experience" | "project" | "skills" | "contact";
  url?: string;
  markdown: string;
  keywords: string[];
}

function containsExcludedOrg(text: string): boolean {
  return /\blnc\b/i.test(text);
}

/**
 * Curated local structured & markdown sources (LinkedIn/Profile summary,
 * roles like Debuggers United, hackathon work, education, and verified contact links).
 * Strictly filters out any LNC / LNC Community entries.
 */
export function getCuratedLocalSources(): CuratedSourceBlock[] {
  const blocks: CuratedSourceBlock[] = [];

  const linkedinProfile = AVAILABLE_SOCIAL_LINKS.find((s) => s.id === "linkedin");
  const githubProfile = AVAILABLE_SOCIAL_LINKS.find((s) => s.id === "github");

  // 1. LinkedIn / Profile Executive Summary
  blocks.push({
    id: "profile-linkedin-summary",
    label: "LinkedIn/Profile",
    category: "linkedin",
    url: linkedinProfile?.href || "#about",
    keywords: [
      "rupam",
      "mandal",
      "linkedin",
      "profile",
      "bio",
      "frontend",
      "developer",
      "about",
      "community",
      "kolkata",
      "india",
    ],
    markdown: [
      `# ${CONTACT_INFO.name} — Profile & LinkedIn Summary`,
      `- **Role:** ${CONTACT_INFO.role}`,
      `- **Location:** ${CONTACT_INFO.location}`,
      `- **Headline Focus:** Building modern, responsive, and visually engaging digital experiences through clean frontend engineering and thoughtful UI design.`,
      `- **Community Leadership:** Founder & Director of Debuggers United, focused on connecting students with technology, collaboration, workshops, and hackathons.`,
      `- **Continuous Learning:** Exploring modern frontend architecture (React, Next.js, TypeScript, Tailwind CSS), Web3, and AI systems.`,
      githubProfile ? `- **GitHub:** ${githubProfile.href}` : "",
      linkedinProfile ? `- **LinkedIn:** ${linkedinProfile.href}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  });

  // 2. Education Source
  blocks.push({
    id: "profile-education",
    label: "Education (SNU)",
    category: "education",
    url: "#about",
    keywords: [
      "education",
      "college",
      "university",
      "sister",
      "nivedita",
      "snu",
      "btech",
      "cse",
      "computer",
      "science",
      "engineering",
      "student",
      "degree",
    ],
    markdown: [
      "# Education",
      "- **Institution:** Sister Nivedita University",
      "- **Degree:** B.Tech — Computer Science and Engineering",
      "- **Current Standing:** 2nd Year Student",
    ].join("\n"),
  });

  // 3. Experience & Community Roles (strictly filtering out LNC / LNC Community)
  const cleanRoles = EXPERIENCE_DATA.filter(
    (item) =>
      !containsExcludedOrg(
        `${item.id} ${item.role} ${item.organization} ${item.description.join(" ")}`
      )
  );

  for (const role of cleanRoles) {
    blocks.push({
      id: `experience-${role.id}`,
      label: `Community: ${role.organization}`,
      category: "experience",
      url: "#experience",
      keywords: [
        "experience",
        "community",
        "leadership",
        role.role.toLowerCase(),
        role.organization.toLowerCase(),
        role.category.toLowerCase(),
        "ambassador",
        "hackathon",
        "web3",
      ],
      markdown: [
        `# ${role.role}${role.showOrgInTitle ? ` — ${role.organization}` : ""}`,
        `- **Organization:** ${role.organization}`,
        `- **Category:** ${role.category}`,
        ...role.description.map((d) => `- ${d}`),
      ].join("\n"),
    });
  }

  // 4. Hackathon & Featured Projects Source
  for (const project of PROJECTS_DATA) {
    if (containsExcludedOrg(`${project.title} ${project.shortDescription}`)) {
      continue;
    }
    blocks.push({
      id: `project-${project.id}`,
      label: project.githubUrl
        ? `Project: ${project.title}`
        : `Case Study: ${project.title}`,
      category: "project",
      url: project.githubUrl || "#projects",
      keywords: [
        project.title.toLowerCase(),
        project.category.toLowerCase(),
        project.statusBadge.toLowerCase(),
        ...(project.hackathonTrack ? [project.hackathonTrack.toLowerCase()] : []),
        ...project.technologies.map((t) => t.toLowerCase()),
        "project",
        "architecture",
        "hackathon",
      ],
      markdown: [
        `# ${project.title} (${project.statusBadge})`,
        `- **Tagline:** ${project.tagline}`,
        project.hackathonTrack ? `- **Track:** ${project.hackathonTrack}` : "",
        project.isConcept ? "- **Stage:** Architecture & B2B Product Concept" : "",
        `- **Overview:** ${project.fullOverview}`,
        `- **Technologies:** ${project.technologies.join(", ")}`,
        `- **Key Features:** ${project.keyFeatures.join("; ")}`,
        project.githubUrl ? `- **Repository:** ${project.githubUrl}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }

  // 5. Skills & Engineering Stack Source
  const byCategory = (cat: "frontend" | "languages" | "tools") =>
    SKILLS_DATA.filter((s) => s.category === cat)
      .map((s) => `${s.name} (${s.tag})`)
      .join(", ");

  blocks.push({
    id: "profile-skills-stack",
    label: "Tech Stack",
    category: "skills",
    url: "#skills",
    keywords: [
      "skills",
      "tech",
      "stack",
      "frontend",
      "react",
      "next",
      "nextjs",
      "typescript",
      "tailwind",
      "javascript",
      "python",
      "java",
      "c",
      "git",
      "figma",
      "vercel",
      ...SKILLS_DATA.map((s) => s.name.toLowerCase()),
    ],
    markdown: [
      "# Technical Skills & Tools",
      `- **Frontend Development:** ${byCategory("frontend")}`,
      `- **Programming Languages:** ${byCategory("languages")}`,
      `- **Development Tools:** ${byCategory("tools")}`,
    ].join("\n"),
  });

  // 6. Contact & Availability
  blocks.push({
    id: "profile-contact",
    label: "Contact Info",
    category: "contact",
    url: "#contact",
    keywords: ["contact", "email", "hire", "connect", "location", "github", "availability"],
    markdown: [
      "# Contact & Availability",
      `- **Name:** ${CONTACT_INFO.name}`,
      `- **Location:** ${CONTACT_INFO.location}`,
      `- **Availability:** ${CONTACT_INFO.availability}`,
      ...AVAILABLE_SOCIAL_LINKS.map((s) => `- **${s.name}:** ${s.href}`),
    ].join("\n"),
  });

  return blocks;
}
