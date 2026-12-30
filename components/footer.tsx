"use client";

import React, { useSyncExternalStore } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import {
  AVAILABLE_SOCIAL_LINKS,
  CONTACT_INFO,
  FOOTER_META,
  FOOTER_NAV_ITEMS,
} from "@/data/contact";
import { SocialIcon } from "@/components/brand-icons";
import { triggerPortfolioIntroReplay } from "@/components/portfolio-intro";

const emptySubscribe = () => () => {};

function useCurrentYear(): number {
  return useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => 2026
  );
}

export function Footer() {
  const currentYear = useCurrentYear();

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth" });
      window.history.pushState(null, "", href);
    }
  };

  return (
    <footer
      aria-label="Site Footer"
      className="bg-[#09090B] text-white border-t border-neutral-800/80 mt-8 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
    >
      <div className="container-custom py-10 sm:py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, "#home")}
              className="font-mono text-2xl font-extrabold tracking-tight text-white hover:opacity-90"
            >
              RUPAM<span className="text-[#FF6A00]">.</span>
            </a>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
              {FOOTER_META.brandName} • {FOOTER_META.roleLabel} • {CONTACT_INFO.location}
            </p>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            {FOOTER_NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="font-mono text-[11px] uppercase tracking-wider text-neutral-400 hover:text-[#FF6A00] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerPortfolioIntroReplay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-[#111114] font-mono text-[10px] uppercase tracking-wider text-neutral-300 hover:border-[#FF6A00] hover:text-[#FF6A00] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Replay Intro</span>
            </button>
            {AVAILABLE_SOCIAL_LINKS.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target={social.id === "email" ? undefined : "_blank"}
                rel={social.id === "email" ? undefined : "noopener noreferrer"}
                aria-label={social.name}
                className="p-2 rounded-lg border border-neutral-800/80 bg-[#111114] text-neutral-300 hover:border-[#FF6A00] hover:text-[#FF6A00] transition-colors"
              >
                <SocialIcon id={social.id} className="h-4 w-4" />
              </a>
            ))}
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, "#home")}
              aria-label="Back to top"
              className="p-2 rounded-lg border border-neutral-800/80 bg-[#111114] text-neutral-400 hover:text-white transition-colors"
            >
              <ArrowUpRight className="h-4 w-4 -rotate-45" />
            </a>
          </div>
        </div>

        <div className="pt-6 border-t border-neutral-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] font-mono text-neutral-500">
          <p>
            &copy; {currentYear} {FOOTER_META.brandName}. All rights reserved.
          </p>
          <p className="text-neutral-400">{FOOTER_META.creditLine}</p>
        </div>
      </div>
    </footer>
  );
}
