import React from "react";

export function TechIcon({ id, className = "h-6 w-6" }: { id: string; className?: string }) {
  switch (id) {
    case "html5":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 3h16l-1.5 16L12 22l-6.5-3z" />
          <path d="M17 7H7l.5 5h9l-.5 5-4 1.2-4-1.2-.2-2" />
        </svg>
      );

    case "css3":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 3h16l-1.5 16L12 22l-6.5-3z" />
          <path d="M7 8h10l-.3 3.5H7.5l.3 4h8.7l-.5 3-4 1.2-4-1.2" />
        </svg>
      );

    case "javascript":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="M11 12v4a2 2 0 0 1-2 2H8" />
          <path d="M14 17a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2h-1a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2h2" />
        </svg>
      );

    case "react":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <ellipse cx="12" cy="12" rx="10" ry="4.5" />
          <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(120 12 12)" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );

    case "nextjs":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="10" />
          <path d="M9 16.5V7.5l8 10.5" />
          <path d="M15 7.5v4.5" />
        </svg>
      );

    case "typescript":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="M7 8h6M10 8v8" />
          <path d="M14 15.5c.5.5 1 .7 1.7.7.9 0 1.5-.4 1.5-1.1 0-.7-.6-1-1.3-1.3l-.7-.3c-1.1-.4-1.8-1-1.8-2.1 0-1.2 1-2.1 2.4-2.1 1 0 1.7.4 2.2 1" />
        </svg>
      );

    case "tailwind":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 12c1.5-3 3.5-4 6-3 1.8.8 2.8 1.8 4 3 2 2 3.5 2.5 5 2 1.5-.5 2.5-2 3-4-1.5 3-3.5 4-6 3-1.8-.8-2.8-1.8-4-3-2-2-3.5-2.5-5-2-1.5.5-2.5 2-3 4z" />
          <path d="M2 18c1.5-3 3.5-4 6-3 1.8.8 2.8 1.8 4 3 2 2 3.5 2.5 5 2 1.5-.5 2.5-2 3-4-1.5 3-3.5 4-6 3-1.8-.8-2.8-1.8-4-3-2-2-3.5-2.5-5-2-1.5.5-2.5 2-3 4z" />
        </svg>
      );

    case "java":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M7 19c3 1.5 7 1.5 10 0" />
          <path d="M8 21c2.5 1 5.5 1 8 0" />
          <path d="M5 15c4 1.5 10 1.5 14 0" />
          <path d="M12 2c-2 2-3 4-2 6 2 2 1 4-1 6" />
          <path d="M15 4c-2 2-2 4-1 6 1.5 1.5 1 3-1 5" />
        </svg>
      );

    case "python":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 2a4 4 0 0 0-4 4v2h4a2 2 0 0 1 2 2v2h2a4 4 0 0 0 4-4V6a4 4 0 0 0-4-4h-4z" />
          <path d="M12 22a4 4 0 0 0 4-4v-2h-4a2 2 0 0 1-2-2v-2H8a4 4 0 0 0-4 4v2a4 4 0 0 0 4 4h4z" />
          <circle cx="9.5" cy="5.5" r=".75" fill="currentColor" />
          <circle cx="14.5" cy="18.5" r=".75" fill="currentColor" />
        </svg>
      );

    case "c":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="12" r="10" />
          <path d="M16 8.5a6 6 0 1 0 0 7" />
        </svg>
      );

    case "git":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="9" r="2.5" />
          <circle cx="6" cy="18" r="2.5" />
          <path d="M6 8.5v7" />
          <path d="M8 7.5l7.5 2.5" />
        </svg>
      );

    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );

    case "vscode":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="m16 2-8 6.5L3.5 5 2 6.5l4 4.5-4 4.5L3.5 17 8 13.5 16 20l6-3V5l-6-3z" />
          <path d="M16 2v18" />
        </svg>
      );

    case "antigravity":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 2 3 7l9 5 9-5-9-5z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 17 9 5 9-5" />
        </svg>
      );

    case "vercel":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 3 22 21H2L12 3z" />
        </svg>
      );

    case "figma":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z" />
          <path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z" />
          <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z" />
          <path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z" />
          <path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="m9 10 2 2-2 2" />
          <path d="M13 14h2" />
        </svg>
      );
  }
}
