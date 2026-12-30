"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SkillItem } from "@/data/skills";
import { TechIcon } from "@/components/tech-icons";
import { GlassLiftCard } from "@/components/glass-lift-card";

interface SkillCardProps {
  skill: SkillItem;
  isLifted: boolean;
  hasAnyLifted: boolean;
  onToggleLift: (id: string) => void;
}

export function SkillCard({
  skill,
  isLifted,
  hasAnyLifted,
  onToggleLift,
}: SkillCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" as const }}
      className="h-full"
      style={{ transformStyle: "preserve-3d" }}
    >
      <GlassLiftCard
        id={skill.id}
        isLifted={isLifted}
        hasAnyLifted={hasAnyLifted}
        onToggleLift={onToggleLift}
        ariaLabel={skill.name}
        className="h-full p-5 flex flex-col justify-between gap-4 overflow-hidden"
      >
        <div className="space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div
              className={`h-10 w-10 rounded-lg bg-[#09090B] border flex items-center justify-center shrink-0 transition-colors ${
                isLifted
                  ? "border-[#FF6A00]/60 text-[#FF6A00]"
                  : "border-white/15 text-neutral-200 group-hover:text-[#FF6A00] group-hover:border-[#FF6A00]/45"
              }`}
            >
              <TechIcon id={skill.id} className="h-5 w-5" />
            </div>

            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white/[0.04] border border-white/15 text-neutral-300 truncate">
              {skill.tag}
            </span>
          </div>

          <div className="space-y-1.5 min-w-0">
            <h3
              className={`text-base font-bold tracking-tight transition-colors ${
                isLifted
                  ? "text-[#FF6A00]"
                  : "text-white group-hover:text-[#FF6A00]"
              }`}
            >
              {skill.name}
            </h3>
            <p className="text-xs text-neutral-300 leading-relaxed line-clamp-3 overflow-hidden">
              {skill.description}
            </p>
          </div>
        </div>
      </GlassLiftCard>
    </motion.div>
  );
}
