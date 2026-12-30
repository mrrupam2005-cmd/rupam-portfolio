export type SocialPlatform = "github" | "linkedin" | "instagram" | "email";

export interface SocialLinkItem {
  id: SocialPlatform;
  name: string;
  handle: string;
  /** Leave empty if not yet configured; unavailable links are hidden automatically */
  href: string;
  isVerified: boolean;
}

export interface FooterNavItem {
  label: string;
  href: string;
}

export const CONTACT_SECTION_META = {
  eyebrow: "GET IN TOUCH",
  headingPrimary: "Let's Build Something",
  headingAccent: "Together.",
  subtitle:
    "Have an idea, an opportunity, or just want to connect? I'd love to hear from you.",
};

export const CONTACT_INFO = {
  name: "Rupam Mandal",
  role: "Frontend Developer",
  location: "Kolkata, West Bengal, India",
  /**
   * Editable email configuration:
   * Replace `address` with your verified email and set `isVerified: true`.
   */
  email: {
    address: "",
    isVerified: false,
    placeholderText: "Email not configured yet — add in data/contact.ts",
  },
  availability: "Open to Collaborations",
};

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "github",
    name: "GitHub",
    handle: "@mrrupam2005-cmd",
    // Verified GitHub profile from project repository metadata
    href: "https://github.com/mrrupam2005-cmd",
    isVerified: true,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "",
    // Editable placeholder: add your verified LinkedIn profile URL to display this link
    href: "",
    isVerified: false,
  },
  {
    id: "instagram",
    name: "Instagram",
    handle: "",
    // Editable placeholder: add your verified Instagram profile URL to display this link
    href: "",
    isVerified: false,
  },
  {
    id: "email",
    name: "Email",
    handle: CONTACT_INFO.email.address,
    // Derived strictly from verified email when configured
    href:
      CONTACT_INFO.email.isVerified && CONTACT_INFO.email.address
        ? `mailto:${CONTACT_INFO.email.address}`
        : "",
    isVerified: CONTACT_INFO.email.isVerified,
  },
];

export const AVAILABLE_SOCIAL_LINKS = SOCIAL_LINKS.filter(
  (item) => item.isVerified && item.href.trim().length > 0
);

export const FOOTER_NAV_ITEMS: FooterNavItem[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export const FOOTER_META = {
  brandName: "RUPAM MANDAL",
  roleLabel: "FRONTEND DEVELOPER",
  creditLine: "Designed & Built with passion by Rupam.",
};
