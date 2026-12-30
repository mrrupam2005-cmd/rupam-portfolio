"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  Sparkles,
  Users,
} from "lucide-react";
import { Hero3DCanvas } from "@/components/3d/hero-3d-canvas";
import { CodeTypographyPortrait } from "@/components/code-typography-portrait";

// Crisp custom brand SVGs (Lucide removed proprietary brand logos in v1)
function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function TwitterIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}

// Editable social links placeholders (editable by user)
const SOCIAL_LINKS = [
  {
    name: "GitHub",
    href: "https://github.com",
    icon: GithubIcon,
    ariaLabel: "Visit Rupam Mandal's GitHub profile",
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    icon: LinkedinIcon,
    ariaLabel: "Visit Rupam Mandal's LinkedIn profile",
  },
  {
    name: "Twitter / X",
    href: "https://twitter.com",
    icon: TwitterIcon,
    ariaLabel: "Visit Rupam Mandal's Twitter/X profile",
  },
  {
    name: "Email",
    href: "mailto:contact@example.com",
    icon: Mail,
    ariaLabel: "Send an email to Rupam Mandal",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const frameVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 28 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1] as const,
      delay: 0.2,
    },
  },
};

export function Hero() {
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    const el = document.getElementById(targetId);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth" });
      window.history.pushState(null, "", `#${targetId}`);
    }
  };

  return (
    <section
      id="home"
      aria-label="Hero Section"
      className="relative min-h-[calc(100vh-5rem)] flex items-center justify-center overflow-hidden py-16 lg:py-24"
    >
      {/* Background Ambient Lighting (Restrained & Elegant) */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[550px] w-[850px] rounded-full bg-gradient-to-b from-[#FF6A00]/10 via-[#FF6A00]/3 to-transparent blur-[120px] -z-20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-white/[0.015] blur-[100px] -z-20"
        aria-hidden="true"
      />

      {/* ====================================================================
          PREMIUM 3D VISUAL: FLOATING GEOMETRIC ARTIFACT
          ==================================================================== */}
      <div
        className="pointer-events-none absolute right-0 lg:-right-8 top-1/2 -translate-y-1/2 w-[340px] sm:w-[480px] lg:w-[640px] h-[340px] sm:h-[480px] lg:h-[640px] -z-10 opacity-70 lg:opacity-85 select-none"
        aria-hidden="true"
      >
        <Hero3DCanvas />
      </div>

      <div className="container-custom w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* ================================================================
              LEFT COLUMN: HERO CONTENT
              ================================================================ */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 flex flex-col justify-center space-y-6 lg:space-y-8 text-left"
          >
            {/* Intro Label & Identity Tags */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111114] border border-white/10 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#FF6A00] animate-pulse" />
                <span className="font-mono text-xs font-semibold tracking-wider text-[#A1A1AA] uppercase">
                  HELLO, I&apos;M
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(255,106,0,0.1)] border border-[rgba(255,106,0,0.25)] text-[#FF6A00] font-mono text-xs font-medium tracking-wide">
                <Sparkles className="h-3 w-3" />
                <span>FRONTEND DEVELOPER</span>
              </div>
            </motion.div>

            {/* Large Name Typography & Headline */}
            <motion.div variants={itemVariants} className="space-y-2">
              <h1 className="text-4xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight text-white leading-[1.08] select-none">
                RUPAM MANDAL
              </h1>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#A1A1AA] leading-tight">
                Building{" "}
                <span className="text-[#FF6A00] relative inline-block underline decoration-[#FF6A00]/30 decoration-wavy decoration-1 underline-offset-8">
                  Digital Experiences.
                </span>
              </h2>
            </motion.div>

            {/* Supporting Description */}
            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-2xl font-normal"
            >
              I&apos;m Rupam Mandal, a Frontend Developer passionate about crafting modern,
              responsive and visually engaging digital experiences through clean code and
              thoughtful design.
            </motion.p>

            {/* Additional Identity / Badges */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#71717A] pt-1"
            >
              <div className="flex items-center gap-1.5 text-zinc-300">
                <Users className="h-3.5 w-3.5 text-[#FF6A00]" />
                <span>Community Builder</span>
              </div>
              <span className="text-white/20">•</span>
              <div className="flex items-center gap-1.5 text-zinc-300">
                <span>Tech Enthusiast</span>
              </div>
            </motion.div>

            {/* CTAs & Social Links Row */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
            >
              {/* Primary CTA */}
              <a
                href="#projects"
                onClick={(e) => handleNavClick(e, "projects")}
                className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl bg-[#FF6A00] text-[#09090B] transition-all duration-200 hover:bg-[#F97316] active:scale-[0.98] shadow-[0_2px_16px_rgba(255,106,0,0.3)] border border-[#FF6A00] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              {/* Secondary CTA */}
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, "contact")}
                className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl bg-[#111114] text-white transition-all duration-200 hover:bg-[#1a1a1a] hover:border-white/25 active:scale-[0.98] border border-white/10 shadow-[0_2px_8px_rgba(0,0,0,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
              >
                <span>Let&apos;s Connect</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#A1A1AA] group-hover:text-white" />
              </a>
            </motion.div>

            {/* Subtle Social Media Links */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-3 pt-2 text-[#71717A]"
            >
              <span className="text-xs font-mono uppercase tracking-widest text-[#71717A] mr-1">
                CONNECT:
              </span>
              <div className="flex items-center gap-2">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.ariaLabel}
                      className="group relative p-2.5 rounded-lg bg-[#111114] border border-white/10 text-[#A1A1AA] transition-all duration-200 hover:text-[#FF6A00] hover:border-[#FF6A00]/40 hover:bg-[#111114] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
                    >
                      <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                    </a>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>

          {/* ================================================================
              RIGHT COLUMN: RUPAM MANDAL PORTRAIT FRAME
              ================================================================ */}
          <motion.div
            variants={frameVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[340px] sm:max-w-[400px] aspect-[4/5]">
              {/* Subtle Orange Glow Behind Frame */}
              <div
                className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#FF6A00]/30 via-[#FF6A00]/10 to-transparent blur-2xl -z-10 opacity-80"
                aria-hidden="true"
              />

              {/* Sophisticated Outer Bordered Frame */}
              <div className="relative h-full w-full rounded-3xl p-3 bg-gradient-to-b from-white/[0.1] to-white/[0.02] border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-sm flex flex-col">
                {/* Frame Top Header Bar */}
                <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 mb-3 text-[11px] font-mono text-[#71717A]">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#FF6A00]" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                  </div>
                  <span className="tracking-widest uppercase text-[10px]">
                    RUPAM MANDAL // DEV
                  </span>
                </div>

                {/* Inner Code Typography Portrait Canvas Area */}
                <div className="relative flex-1 w-full rounded-2xl bg-[#09090B] border border-white/10 overflow-hidden group">
                  {/* Animated Code Typography Portrait */}
                  <CodeTypographyPortrait
                    src="/images/rupam-portrait.webp"
                    alt="Rupam Mandal - Code Typography Portrait"
                  />

                  {/* Elegant Vignette Overlay for Seamless Lower Card Integration */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-transparent to-transparent pointer-events-none z-10"
                    aria-hidden="true"
                  />

                  {/* Technical Corner Brackets */}
                  <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#FF6A00]/70 z-20" />
                  <div className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#FF6A00]/70 z-20" />
                  <div className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#FF6A00]/70 z-20" />
                  <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#FF6A00]/70 z-20" />

                  {/* Floating Identity Micro-Card */}
                  <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-[#09090B]/85 backdrop-blur-md border border-white/10 z-20 flex items-center justify-between shadow-[0_8px_20px_rgba(0,0,0,0.6)]">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF6A00] animate-pulse" />
                        <p className="text-xs font-bold text-white tracking-wide">
                          Rupam Mandal
                        </p>
                      </div>
                      <p className="text-[10px] font-mono text-[#A1A1AA] uppercase tracking-wider">
                        Frontend Developer
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="px-2 py-0.5 rounded-md bg-[rgba(255,106,0,0.12)] border border-[rgba(255,106,0,0.3)] text-[#FF6A00] font-mono text-[10px] font-medium tracking-wide">
                        SNU • CSE
                      </span>
                    </div>
                  </div>
                </div>

                {/* Frame Bottom Status Bar */}
                <div className="flex items-center justify-between px-3 pt-2 text-[10px] font-mono text-[#71717A]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>STATUS: ONLINE</span>
                  </span>
                  <span className="text-[#FF6A00]">DEV // PORTFOLIO</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
