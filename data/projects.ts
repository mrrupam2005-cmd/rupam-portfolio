export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  tagline: string;
  category: string;
  statusBadge: string;
  isConcept?: boolean;
  shortDescription: string;
  fullOverview: string;
  technologies: string[];
  keyFeatures: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  hackathonTrack?: string;
}

export const PROJECTS_DATA: ProjectItem[] = [
  // ============================================================================
  // PROJECT 01 — ASKLEYA
  // ============================================================================
  {
    id: "askleya",
    number: "01",
    title: "ASKLEYA",
    tagline: "Intelligent Care, Decoded",
    category: "Full Stack & Healthcare",
    statusBadge: "Hackathon Project",
    hackathonTrack: "Diversion 2K26 Hackathon",
    shortDescription:
      "A comprehensive intelligent healthcare ecosystem featuring AI-assisted medical consultations, digital health records, pharmacy and blood bank tracking, and ambulance logistics.",
    fullOverview:
      "Developed for the Diversion 2K26 hackathon, ASKLEYA is an intelligent healthcare platform engineered to streamline patient-provider interactions. It unifies AI-driven preliminary symptom analysis, doctor consultation rooms, real-time messaging, emergency dispatch coordination, and digital prescription tracking into an accessible, multilingual patient interface.",
    technologies: [
      "React.js",
      "Vite",
      "Tailwind CSS",
      "React Router",
      "Vercel",
      "JavaScript",
    ],
    keyFeatures: [
      "AI Doctor module for intelligent symptom triage and preliminary consultation guidance",
      "Doctor & patient consultation rooms with real-time appointment and messaging workflows",
      "Multilingual interface with dynamic language switching for broad accessibility",
      "Integrated pharmacy and blood bank locator directory with inventory status",
      "Emergency ambulance dispatch coordination and driver dashboards",
      "Digital prescription writing and patient medical history management",
    ],
    githubUrl: "https://github.com/mrrupam2005-cmd/ASKLEYA-FOR-DIVERSION2K26",
  },

  // ============================================================================
  // PROJECT 02 — RaktSetu
  // ============================================================================
  {
    id: "raktsetu",
    number: "02",
    title: "RaktSetu",
    tagline: "Blood Inventory & Donor Coordination Platform",
    category: "Machine Learning & Logistics",
    statusBadge: "ML Healthcare System",
    shortDescription:
      "A specialized blood supply management and emergency donor coordination platform engineered to minimize inventory wastage and accelerate urgent donor matching.",
    fullOverview:
      "RaktSetu addresses critical inefficiencies in blood banking by integrating algorithmic shelf-life management with machine learning demand forecasting. The platform coordinates between certified blood banks, regional hospitals, and voluntary donors to ensure critical blood products reach patients in need before expiration.",
    technologies: [
      "Python",
      "Machine Learning",
      "Random Forest",
      "Geospatial APIs",
      "React.js",
      "Tailwind CSS",
    ],
    keyFeatures: [
      "FEFO (First-Expired, First-Out) inventory dispatch protocol to prevent blood component wastage",
      "Random Forest regression models for regional blood demand and requirement forecasting",
      "Geospatial proximity-based donor matching algorithm for rapid emergency response",
      "Blood bank inventory monitoring dashboards with automated critical low-stock alerts",
      "Verified donor coordination pipeline ensuring safe, timely communication",
    ],
  },

  // ============================================================================
  // PROJECT 03 — Dead Man's Switch
  // ============================================================================
  {
    id: "dead-mans-switch",
    number: "03",
    title: "Dead Man's Switch",
    tagline: "Decentralized Inactivity Verification on Algorand",
    category: "Web3 & Blockchain",
    statusBadge: "Algorand Hackathon",
    hackathonTrack: "Algorand Track @ Hacktropica",
    shortDescription:
      "A decentralized smart contract protocol developed on Algorand that triggers automated cryptographic asset distribution or credential release upon verified creator inactivity.",
    fullOverview:
      "Engineered during Hacktropica in the Algorand blockchain track, this project implements a trustless dead man's switch. By relying on deterministic on-chain consensus rather than centralized third-party custodians, users can establish verifiable check-in intervals that automatically trigger pre-programmed transactions or data reveals if the owner fails to signal presence.",
    technologies: [
      "Algorand",
      "Blockchain",
      "PyTeAL",
      "Smart Contracts",
      "Web3",
      "TypeScript",
    ],
    keyFeatures: [
      "Algorand smart contract architecture utilizing on-chain time and state verification",
      "Cryptographic heartbeat check-in mechanism for periodic account owner validation",
      "Trustless conditional asset distribution to designated beneficiary wallets upon inactivity",
      "Elimination of centralized custodians or legal intermediaries through code-enforced rules",
      "Immutable transaction auditing on the Algorand distributed ledger",
    ],
  },

  // ============================================================================
  // PROJECT 04 — MEDIX AI
  // ============================================================================
  {
    id: "medix-ai",
    number: "04",
    title: "MEDIX AI",
    tagline: "AI Healthcare Technology & B2B Architecture Concept",
    category: "AI & System Design",
    statusBadge: "Product Concept",
    isConcept: true,
    shortDescription:
      "A conceptual B2B healthcare intelligence system designed to explore automated clinical decision support, hospital workflow optimization, and diagnostic assistance.",
    fullOverview:
      "MEDIX AI is a forward-looking B2B product concept exploring how artificial intelligence can alleviate administrative burden and assist medical practitioners. Conceptualized from the ground up, it maps out enterprise architectures for clinical triage, hospital resource management, and secure medical data synthesis for healthcare organizations.",
    technologies: [
      "AI Architecture",
      "B2B Healthcare",
      "System Design",
      "UI/UX Prototyping",
      "Clinical Workflow",
    ],
    keyFeatures: [
      "B2B enterprise architecture concept tailored for clinical hospital management systems",
      "Clinical decision support framework modeling for diagnostic assistance",
      "Automated clinical note summarization and structured medical record extraction",
      "Hospital department resource allocation and patient admission workflow modeling",
      "Conceptual data privacy architecture aligned with medical compliance standards",
    ],
  },
];
