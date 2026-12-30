"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, FileText, ArrowUpRight, ChevronLeft } from "lucide-react";
import { PROJECTS_DATA, ProjectItem } from "@/data/projects";
import { EXPERIENCE_DATA } from "@/data/experience";
import { CodeTypographyPortrait } from "@/components/code-typography-portrait";
import { ProjectDetailsModal } from "@/components/project-details-modal";
import { ResumeSummaryModal } from "@/components/resume-summary-modal";
import { GlassLiftCard, useGlassLiftGroup } from "@/components/glass-lift-card";

export function BentoDashboard() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [resumeOpen, setResumeOpen] = useState(false);

  const [activeExperienceIdx, setActiveExperienceIdx] = useState<number | null>(
    null
  );

  // Group-scoped Lift-off Tap states
  const {
    activeLiftId: row1LiftId,
    toggleLift: toggleRow1Lift,
    groupRef: row1GroupRef,
  } = useGlassLiftGroup(Boolean(selectedProject) || resumeOpen);
  const {
    activeLiftId: tileLiftId,
    toggleLift: toggleTileLift,
    groupRef: selectedProjectsGroupRef,
  } = useGlassLiftGroup(Boolean(selectedProject));
  const {
    activeLiftId: expLiftId,
    toggleLift: toggleExpLift,
    groupRef: expCardsGroupRef,
  } = useGlassLiftGroup();

  const cleanExperience = EXPERIENCE_DATA.filter(
    (item) =>
      !/\blnc\b/i.test(`${item.id} ${item.role} ${item.organization}`)
  );

  const scrollToProjects = () => {
    const el = document.getElementById("projects");
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      window.history.pushState(null, "", "#projects");
    }
  };

  const activeExperience =
    activeExperienceIdx !== null ? cleanExperience[activeExperienceIdx] : null;

  return (
    <section
      id="home"
      aria-label="Portfolio Overview"
      className="relative py-8 sm:py-12 lg:py-14 scroll-mt-20 overflow-x-clip touch-pan-y"
    >
      <div className="container-custom space-y-5">
        {/* ==================================================================
            ROW 1 (SPLIT 12-COL): Introduction + Selected Projects
            ================================================================== */}
        <div
          ref={row1GroupRef}
          style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch overflow-x-clip py-1"
        >
          {/* LEFT (7 COLS): Introduction */}
          <div className="lg:col-span-7" style={{ transformStyle: "preserve-3d" }}>
            <GlassLiftCard
              id="intro-panel"
              isLifted={row1LiftId === "intro-panel"}
              hasAnyLifted={row1LiftId !== null}
              onToggleLift={toggleRow1Lift}
              ariaLabel="Introduction"
              className="h-full p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
                  Introduction
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/15 text-[11px] font-medium text-[#FF6A00]">
                  Frontend Developer
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center my-auto">
                {/* Typographic Identity & CTAs */}
                <div className="sm:col-span-7 space-y-5">
                  <div className="space-y-2">
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.05]">
                      RUPAM MANDAL
                    </h1>
                    <p className="text-lg sm:text-2xl font-bold tracking-tight text-neutral-300">
                      Building{" "}
                      <span className="text-[#FF6A00]">
                        Digital Experiences.
                      </span>
                    </p>
                  </div>

                  <p className="text-sm text-neutral-300 leading-relaxed">
                    B.Tech CSE student at Sister Nivedita University crafting
                    modern, responsive web interfaces through clean frontend
                    engineering and thoughtful product design.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={scrollToProjects}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF6A00] text-[#09090B] text-xs font-semibold hover:bg-[#F97316] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
                    >
                      <span>Explore Projects</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setResumeOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/[0.04] border border-white/15 text-xs font-medium text-neutral-200 hover:border-[#FF6A00]/60 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#FF6A00]" />
                      <span>Resume / CV</span>
                    </button>
                  </div>
                </div>

                {/* Integrated Code Typography Portrait Frame */}
                <div className="sm:col-span-5" data-no-lift="true">
                  <div className="relative mx-auto w-full max-w-[230px] sm:max-w-none aspect-[4/5] rounded-lg border border-white/15 bg-[#09090B] overflow-hidden group">
                    <CodeTypographyPortrait
                      src="/images/rupam-portrait.webp"
                      alt="Rupam Mandal — Code Typography Portrait"
                    />
                  </div>
                </div>
              </div>
            </GlassLiftCard>
          </div>

          {/* RIGHT (5 COLS): Selected Projects */}
          <div className="lg:col-span-5" style={{ transformStyle: "preserve-3d" }}>
            <GlassLiftCard
              id="selected-projects-panel"
              isLifted={row1LiftId === "selected-projects-panel"}
              hasAnyLifted={row1LiftId !== null}
              onToggleLift={toggleRow1Lift}
              ariaLabel="Selected Projects"
              className="h-full p-6 sm:p-7 flex flex-col justify-between gap-5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
                  Selected Projects
                </span>
                <button
                  type="button"
                  onClick={scrollToProjects}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#FF6A00] hover:text-[#F97316] transition-colors"
                >
                  <span>Archive</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                ref={selectedProjectsGroupRef}
                style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1 overflow-x-clip py-1"
              >
                {PROJECTS_DATA.map((project, index) => {
                  const isFeatured = index === 0;
                  const isTileLifted = tileLiftId === project.id;

                  return (
                    <GlassLiftCard
                      key={project.id}
                      id={project.id}
                      isLifted={isTileLifted}
                      hasAnyLifted={tileLiftId !== null}
                      featured={isFeatured}
                      onToggleLift={toggleTileLift}
                      ariaLabel={project.title}
                      className="p-4 flex flex-col justify-between gap-3 rounded-lg"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded ${
                              isFeatured || isTileLifted
                                ? "bg-[#FF6A00]/15 text-[#FF6A00] border border-[#FF6A00]/35"
                                : "bg-white/[0.04] border border-white/15 text-neutral-400"
                            }`}
                          >
                            {isFeatured ? "Featured" : project.number}
                          </span>
                        </div>

                        <h2
                          className={`text-sm font-bold tracking-tight transition-colors ${
                            isTileLifted
                              ? "text-[#FF6A00]"
                              : "text-white group-hover:text-[#FF6A00]"
                          }`}
                        >
                          {project.title}
                        </h2>

                        <p className="text-xs text-neutral-300 line-clamp-2 leading-relaxed">
                          {project.tagline}
                        </p>
                      </div>

                      <div className="space-y-2.5 pt-1">
                        <div className="flex flex-wrap gap-1">
                          {project.technologies.slice(0, 2).map((tech) => (
                            <span
                              key={tech}
                              className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/15 text-[10px] text-neutral-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProject(project);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#FF6A00] hover:text-[#F97316] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF6A00]"
                        >
                          <span>Case study</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </GlassLiftCard>
                  );
                })}
              </div>
            </GlassLiftCard>
          </div>
        </div>

        {/* ==================================================================
            ROW 2 (FULL-WIDTH 12-COL): Experience
            ================================================================== */}
        <div
          id="experience"
          className="scroll-mt-24 bg-[#111114] border border-white/15 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
              Experience
            </span>

            {activeExperience !== null ? (
              <button
                type="button"
                onClick={() => setActiveExperienceIdx(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#FF6A00] hover:underline"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>All Roles</span>
              </button>
            ) : (
              <span className="text-xs font-medium text-neutral-400">
                Community &amp; Leadership
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {activeExperience !== null && activeExperienceIdx !== null ? (
              <motion.div
                key={activeExperience.id}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                }
                transition={{ duration: 0.2 }}
                className="p-5 sm:p-6 rounded-xl bg-white/[0.035] border border-[#FF6A00]/60 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <span className="text-xs font-medium text-[#FF6A00]">
                    {activeExperience.category}
                  </span>
                  <span className="text-xs text-neutral-400">
                    {activeExperience.organization}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {activeExperience.role}
                  {activeExperience.showOrgInTitle && (
                    <span className="text-neutral-400 font-medium">
                      {" "}
                      — {activeExperience.organization}
                    </span>
                  )}
                </h3>

                <ul className="space-y-2 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  {activeExperience.description.map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF6A00] shrink-0 mt-2" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveExperienceIdx(null)}
                    className="px-3 py-1.5 rounded-md bg-white/[0.04] border border-white/15 text-xs font-medium text-neutral-300 hover:text-white"
                  >
                    ← Back to Roles
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveExperienceIdx(
                        (activeExperienceIdx + 1) % cleanExperience.length
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#FF6A00] text-[#09090B] text-xs font-semibold hover:bg-[#F97316]"
                  >
                    <span>Next Role</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div
                ref={expCardsGroupRef}
                style={{
                  perspective: "1500px",
                  transformStyle: "preserve-3d",
                }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-x-clip py-1"
              >
                {cleanExperience.map((item, idx) => {
                  const isRoleLifted = expLiftId === item.id;
                  return (
                    <GlassLiftCard
                      key={item.id}
                      id={item.id}
                      isLifted={isRoleLifted}
                      hasAnyLifted={expLiftId !== null}
                      featured={idx === 0}
                      onToggleLift={toggleExpLift}
                      ariaLabel={item.role}
                      className="p-5 rounded-lg flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-medium text-[#FF6A00]">
                          {item.category}
                        </span>
                        <h3
                          className={`text-sm sm:text-base font-bold tracking-tight transition-colors ${
                            isRoleLifted
                              ? "text-[#FF6A00]"
                              : "text-white group-hover:text-[#FF6A00]"
                          }`}
                        >
                          {item.role}
                          {item.showOrgInTitle && (
                            <span className="text-neutral-400 font-medium">
                              {" "}
                              — {item.organization}
                            </span>
                          )}
                        </h3>
                        <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed line-clamp-2">
                          {item.description.join(" ")}
                        </p>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveExperienceIdx(idx);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#FF6A00] hover:text-[#F97316] transition-colors"
                        >
                          <span>Role details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </GlassLiftCard>
                  );
                })}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Reusable Project Details Modal (Portalized) */}
      <ProjectDetailsModal
        project={selectedProject}
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
      />

      {/* Resume / CV Summary Modal */}
      <ResumeSummaryModal
        isOpen={resumeOpen}
        onClose={() => setResumeOpen(false)}
      />
    </section>
  );
}
