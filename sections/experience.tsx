"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Users,
  Sparkles,
  Compass,
  Trophy,
  Layers,
} from "lucide-react";
import {
  EXPERIENCE_DATA,
  EXPERIENCE_SECTION_META,
  ExperienceItem,
} from "@/data/experience";

function RoleIcon({ iconKey }: { iconKey: ExperienceItem["iconKey"] }) {
  switch (iconKey) {
    case "users":
      return <Users className="h-5 w-5 text-[#FF6A00]" />;
    case "sparkles":
      return <Sparkles className="h-5 w-5 text-[#FF6A00]" />;
    case "compass":
      return <Compass className="h-5 w-5 text-[#FF6A00]" />;
    case "trophy":
      return <Trophy className="h-5 w-5 text-[#FF6A00]" />;
    default:
      return <Layers className="h-5 w-5 text-[#FF6A00]" />;
  }
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export function Experience() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="experience"
      aria-label="Experience & Leadership Section"
      className="relative bg-[#09090B] py-20 lg:py-28 overflow-hidden border-t border-neutral-800 scroll-mt-20"
    >
      {/* Subtle Ambient Lighting */}
      <div
        className="pointer-events-none absolute top-1/3 left-0 -translate-y-1/2 h-[480px] w-[480px] rounded-full bg-gradient-to-r from-[#FF6A00]/6 via-[#F97316]/2 to-transparent blur-[140px] -z-10"
        aria-hidden="true"
      />

      <div className="container-custom">
        <motion.div
          variants={containerVariants}
          initial={prefersReducedMotion ? "visible" : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="space-y-14 sm:space-y-16"
        >
          {/* ================================================================
              1. EDITORIAL SECTION HEADER
              ================================================================ */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <motion.div variants={itemVariants} className="space-y-4 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111114] border border-neutral-800 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-[#FF6A00]" />
                <span className="font-mono text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                  {EXPERIENCE_SECTION_META.eyebrow}
                </span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                {EXPERIENCE_SECTION_META.headingPrimary}{" "}
                <span className="text-[#FF6A00]">
                  {EXPERIENCE_SECTION_META.headingAccent}
                </span>
              </h2>

              <p className="text-base sm:text-lg text-neutral-400 leading-relaxed max-w-2xl">
                {EXPERIENCE_SECTION_META.subtitle}
              </p>
            </motion.div>

            {/* Editorial Summary Pill */}
            <motion.div variants={itemVariants} className="shrink-0">
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#111114] border border-neutral-800 text-xs font-mono text-neutral-400">
                <Users className="h-4 w-4 text-[#FF6A00]" />
                <span className="text-white font-semibold">
                  Community &amp; Leadership
                </span>
                <span className="text-white/20">•</span>
                <span className="text-[#FF6A00]">
                  0{EXPERIENCE_DATA.length} Initiatives
                </span>
              </div>
            </motion.div>
          </div>

          {/* ================================================================
              2. EDITORIAL TIMELINE WITH GLOWING NODES & CONNECTING LINES
              ================================================================ */}
          <div className="relative">
            {/* Primary Vertical Connecting Spine */}
            <div
              className="absolute left-[15px] sm:left-[23px] md:left-[31px] top-8 bottom-8 w-[2px] bg-gradient-to-b from-[#FF6A00]/65 via-[#F97316]/25 to-neutral-800"
              aria-hidden="true"
            />

            <div className="space-y-6 sm:space-y-8">
              {EXPERIENCE_DATA.map((item, index) => (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  className="relative pl-10 sm:pl-16 md:pl-20 group"
                >
                  {/* Glowing Timeline Node */}
                  <div
                    className="absolute left-[15px] sm:left-[23px] md:left-[31px] top-8 -translate-x-1/2 flex items-center justify-center h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-[#09090B] border border-[#FF6A00]/45 group-hover:border-[#FF6A00] transition-all duration-300 z-10 shadow-[0_0_18px_rgba(255,106,0,0.22)] group-hover:shadow-[0_0_24px_rgba(255,106,0,0.45)]"
                    aria-hidden="true"
                  >
                    <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-[#FF6A00] group-hover:scale-125 transition-transform duration-300 shadow-[0_0_10px_#FF6A00]" />
                  </div>

                  {/* Subtle Horizontal Branch Connector Line */}
                  <div
                    className="hidden sm:block absolute left-[23px] md:left-[31px] top-[47px] w-7 md:w-10 h-[1px] bg-gradient-to-r from-[#FF6A00]/50 to-neutral-800 group-hover:from-[#FF6A00] group-hover:to-[#F97316]/40 transition-colors duration-300"
                    aria-hidden="true"
                  />

                  {/* Distinct Role Card */}
                  <article className="relative rounded-2xl sm:rounded-3xl bg-[#111114] border border-neutral-800 p-5 sm:p-7 lg:p-8 hover:border-[#FF6A00]/50 hover:bg-[#16161a] transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.55)] overflow-hidden">
                    {/* Subtle Top-Edge Highlight on Hover */}
                    <div
                      className="pointer-events-none absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#FF6A00]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      aria-hidden="true"
                    />

                    {/* Card Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-neutral-800 pb-5">
                      <div className="flex items-start gap-3.5 sm:gap-4">
                        <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-[#09090B] border border-neutral-800 flex items-center justify-center shrink-0 group-hover:border-[#FF6A00]/50 transition-colors">
                          <RoleIcon iconKey={item.iconKey} />
                        </div>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold tracking-wider text-[#FF6A00]">
                              0{index + 1}
                            </span>
                            <span className="text-neutral-700">/</span>
                            <span className="font-mono text-xs text-neutral-400">
                              {item.organization}
                            </span>
                          </div>

                          <h3 className="text-lg sm:text-2xl font-bold tracking-tight text-white group-hover:text-zinc-50 transition-colors">
                            {item.role}
                            {item.showOrgInTitle && (
                              <span className="text-neutral-400 font-medium">
                                {" "}
                                — {item.organization}
                              </span>
                            )}
                          </h3>
                        </div>
                      </div>

                      <span className="self-start sm:self-center px-3 py-1 rounded-full bg-[#FF6A00]/10 border border-[#FF6A00]/30 text-[#FF6A00] font-mono text-[11px] uppercase tracking-wider font-semibold shrink-0">
                        {item.category}
                      </span>
                    </div>

                    {/* Role Description Items */}
                    <div className="pt-5">
                      <ul className="space-y-2.5">
                        {item.description.map((line, lineIdx) => (
                          <li
                            key={lineIdx}
                            className="flex items-start gap-3 text-sm sm:text-base text-neutral-400 leading-relaxed"
                          >
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-[#FF6A00] shrink-0 mt-2.5 shadow-[0_0_6px_#FF6A00]"
                              aria-hidden="true"
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ================================================================
              3. EDITORIAL FOOTNOTE
              ================================================================ */}
          <motion.div
            variants={itemVariants}
            className="pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-neutral-500"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#FF6A00] shrink-0" />
              <span className="font-mono">
                Student-led communities, ambassador programs &amp; collaborative tech ecosystems
              </span>
            </div>
            <span className="font-mono text-neutral-400">
              Leadership &amp; Community Roles
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
