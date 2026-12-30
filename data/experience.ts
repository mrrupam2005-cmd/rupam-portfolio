export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  showOrgInTitle?: boolean;
  category: string;
  description: string[];
  iconKey: "users" | "sparkles" | "compass" | "trophy";
}

export const EXPERIENCE_SECTION_META = {
  eyebrow: "EXPERIENCE & LEADERSHIP",
  headingPrimary: "Beyond Code.",
  headingAccent: "Building Communities.",
  subtitle:
    "My journey in technology, leadership, community building and collaboration.",
};

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    id: "debuggers-united",
    role: "Founder & Director",
    organization: "Debuggers United",
    showOrgInTitle: true,
    category: "Community Leadership",
    iconKey: "users",
    description: [
      "Founded and lead a growing technology community.",
      "Focus on community building, collaboration, technology and student engagement.",
    ],
  },
  {
    id: "gemini-student-ambassador",
    role: "Gemini Student Ambassador",
    organization: "Google Gemini Ecosystem",
    category: "Student Ambassador",
    iconKey: "sparkles",
    description: [
      "Representing and promoting Gemini-related learning and student engagement initiatives.",
    ],
  },
  {
    id: "hackquest-advocate",
    role: "HackQuest Advocate",
    organization: "HackQuest",
    category: "Ecosystem Advocate",
    iconKey: "compass",
    description: [
      "Supporting Web3 learning, community engagement and ecosystem activities.",
    ],
  },
  {
    id: "unstop-campus-champion",
    role: "Unstop Campus Champion",
    organization: "Unstop",
    category: "Campus Community",
    iconKey: "trophy",
    description: [
      "Supporting student engagement and opportunities through the campus community.",
    ],
  },
];
