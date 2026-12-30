"use client";

import React, { useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  SKILL_CATEGORIES,
  SKILLS_DATA,
  SkillCategory,
} from "@/data/skills";
import { SkillCard } from "@/components/skill-card";
import { useGlassLiftGroup } from "@/components/glass-lift-card";
import { cn } from "@/lib/utils";

export function Skills() {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<SkillCategory>("all");
  const { activeLiftId, setActiveLiftId, toggleLift, groupRef } =
    useGlassLiftGroup();

  const filteredSkills = useMemo(() => {
    if (activeCategory === "all") return SKILLS_DATA;
    return SKILLS_DATA.filter((skill) => skill.category === activeCategory);
  }, [activeCategory]);

  return (
    <section
      id="skills"
      aria-label="Skills and Technologies Section"
      className="py-10 sm:py-14 scroll-mt-20 overflow-x-clip touch-pan-y"
    >
      <div className="container-custom space-y-6">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-5"
        >
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
              Tech Stack
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Tools I Use to <span className="text-[#FF6A00]">Build.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SKILL_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              const count =
                cat.id === "all"
                  ? SKILLS_DATA.length
                  : SKILLS_DATA.filter((s) => s.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveLiftId(null);
                    setActiveCategory(cat.id);
                  }}
                  className={cn(
                    "px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]",
                    isActive
                      ? "bg-[#FF6A00] text-[#09090B] border-[#FF6A00] font-semibold"
                      : "bg-[#111114] text-neutral-400 border-white/15 hover:text-white hover:border-[#FF6A00]/60"
                  )}
                >
                  <span>{cat.label}</span>
                  <span
                    className={cn(
                      "text-[10px] px-1.5 rounded",
                      isActive ? "bg-[#09090B]/20" : "bg-[#09090B]"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <div
          ref={groupRef}
          style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-x-clip py-2"
        >
          {filteredSkills.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              isLifted={activeLiftId === skill.id}
              hasAnyLifted={activeLiftId !== null}
              onToggleLift={toggleLift}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
