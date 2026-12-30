"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PROJECTS_DATA, ProjectItem } from "@/data/projects";
import { ProjectCard } from "@/components/project-card";
import { ProjectCoverflowDeck } from "@/components/project-coverflow-deck";
import { ProjectDetailsModal } from "@/components/project-details-modal";
import { useGlassLiftGroup } from "@/components/glass-lift-card";

export function Projects() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [viewMode, setViewMode] = useState<"deck" | "grid">("deck");
  const {
    activeLiftId: liftedId,
    setActiveLiftId: setLiftedId,
    toggleLift: handleToggleLift,
    groupRef: gridContainerRef,
  } = useGlassLiftGroup(Boolean(selectedProject));

  return (
    <section
      id="projects"
      aria-label="Featured Projects Section"
      className="py-10 sm:py-14 scroll-mt-20 overflow-x-clip touch-pan-y"
    >
      <div className="container-custom space-y-6">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-4"
        >
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
              Selected Work
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Projects I&apos;ve <span className="text-[#FF6A00]">Built.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Project Layout Mode"
              className="inline-flex rounded-lg bg-[#111114] border border-white/15 p-1"
            >
              <button
                type="button"
                onClick={() => {
                  setLiftedId(null);
                  setViewMode("deck");
                }}
                className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  viewMode === "deck"
                    ? "bg-[#FF6A00] text-[#09090B] font-semibold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                Deck
              </button>
              <button
                type="button"
                onClick={() => {
                  setLiftedId(null);
                  setViewMode("grid");
                }}
                className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  viewMode === "grid"
                    ? "bg-[#FF6A00] text-[#09090B] font-semibold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                Grid
              </button>
            </div>
          </div>
        </motion.div>

        {viewMode === "deck" ? (
          <ProjectCoverflowDeck
            projects={PROJECTS_DATA}
            onOpenDetails={(p) => setSelectedProject(p)}
            isModalOpen={Boolean(selectedProject)}
          />
        ) : (
          <div
            ref={gridContainerRef}
            style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
            className="grid grid-cols-1 md:grid-cols-2 gap-5 overflow-x-clip py-3"
          >
            {PROJECTS_DATA.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                featured={index === 0}
                isLifted={liftedId === project.id}
                hasAnyLifted={liftedId !== null}
                onToggleLift={handleToggleLift}
                onOpenDetails={(p) => setSelectedProject(p)}
              />
            ))}
          </div>
        )}
      </div>

      <ProjectDetailsModal
        project={selectedProject}
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
