export type SkillCategory = "all" | "frontend" | "languages" | "tools";

export interface SkillItem {
  id: string;
  name: string;
  category: "frontend" | "languages" | "tools";
  description: string;
  tag: string;
}

export const SKILL_CATEGORIES: { id: SkillCategory; label: string }[] = [
  { id: "all", label: "All Technologies" },
  { id: "frontend", label: "Frontend" },
  { id: "languages", label: "Languages" },
  { id: "tools", label: "Tools & Ecosystem" },
];

export const SKILLS_DATA: SkillItem[] = [
  // ============================================================================
  // A. FRONTEND DEVELOPMENT
  // ============================================================================
  {
    id: "html5",
    name: "HTML5",
    category: "frontend",
    description: "Semantic page architecture, accessible markup, and modern web platform APIs.",
    tag: "Markup & Structure",
  },
  {
    id: "css3",
    name: "CSS3",
    category: "frontend",
    description: "Responsive layouts, Flexbox, Grid, CSS custom properties, and micro-animations.",
    tag: "Styling & Motion",
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "frontend",
    description: "Modern ES6+ syntax, asynchronous programming, DOM manipulation, and browser APIs.",
    tag: "Core Web Language",
  },
  {
    id: "react",
    name: "React.js",
    category: "frontend",
    description: "Declarative component-driven interfaces, custom hooks, and reactive UI architecture.",
    tag: "UI Library",
  },
  {
    id: "nextjs",
    name: "Next.js",
    category: "frontend",
    description: "App Router, server/client components, route handlers, and performant web apps.",
    tag: "React Framework",
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "frontend",
    description: "Type safety, robust interface modeling, generics, and maintainable scalable codebases.",
    tag: "Typed JavaScript",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "frontend",
    description: "Utility-first design systems, rapid responsive styling, and modern token integration.",
    tag: "Utility Styling",
  },

  // ============================================================================
  // B. PROGRAMMING LANGUAGES
  // ============================================================================
  {
    id: "java",
    name: "Java",
    category: "languages",
    description: "Object-oriented software principles, core data structures, algorithms, and backend foundations.",
    tag: "OOP & Algorithms",
  },
  {
    id: "python",
    name: "Python",
    category: "languages",
    description: "Scripting, algorithm implementations, problem-solving, and computational logic.",
    tag: "Scripting & Logic",
  },
  {
    id: "c",
    name: "C",
    category: "languages",
    description: "Procedural programming, memory pointers, foundational systems, and computing fundamentals.",
    tag: "Systems & Memory",
  },

  // ============================================================================
  // C. DEVELOPMENT TOOLS
  // ============================================================================
  {
    id: "git",
    name: "Git",
    category: "tools",
    description: "Distributed version control, branch management, collaborative workflows, and history tracking.",
    tag: "Version Control",
  },
  {
    id: "github",
    name: "GitHub",
    category: "tools",
    description: "Source code repository hosting, issue collaboration, pull requests, and open source exploration.",
    tag: "Collaboration",
  },
  {
    id: "vscode",
    name: "VS Code",
    category: "tools",
    description: "Primary development environment configured with linting, formatting, and debugging workflows.",
    tag: "Code Editor",
  },
  {
    id: "antigravity",
    name: "Antigravity",
    category: "tools",
    description: "Advanced agentic development workflow, AI architectural acceleration, and terminal tooling.",
    tag: "AI Architecture",
  },
  {
    id: "vercel",
    name: "Vercel",
    category: "tools",
    description: "Continuous deployment platform, edge networks, preview branches, and cloud hosting.",
    tag: "Cloud Deployment",
  },
  {
    id: "figma",
    name: "Figma",
    category: "tools",
    description: "UI/UX wireframing, design token handoff, layout prototyping, and visual asset extraction.",
    tag: "Interface Design",
  },
];
