"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { ProjectItem } from "@/data/projects";
import { GlassLiftCard, useGlassLiftDismiss } from "@/components/glass-lift-card";

interface ProjectCoverflowDeckProps {
  projects: ProjectItem[];
  onOpenDetails: (project: ProjectItem) => void;
  isModalOpen?: boolean;
}

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

const DRAG_THRESHOLD_PX = 8;
const SWIPE_THRESHOLD_PX = 42;

export function ProjectCoverflowDeck({
  projects,
  onOpenDetails,
  isModalOpen = false,
}: ProjectCoverflowDeckProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [liftedId, setLiftedId] = useState<string | null>(null);
  const deckStageRef = useRef<HTMLDivElement | null>(null);

  useGlassLiftDismiss(
    liftedId,
    () => setLiftedId(null),
    deckStageRef,
    isModalOpen
  );

  const pointerStartXRef = useRef<number | null>(null);

  const total = projects.length;
  if (total === 0) return null;

  const activeProject = projects[activeIndex] ?? projects[0];
  const isLifted = liftedId === activeProject.id;

  const goToIndex = (next: number) => {
    const normalized = ((next % total) + total) % total;
    setDirection(next >= activeIndex ? 1 : -1);
    setLiftedId(null);
    setActiveIndex(normalized);
  };

  const handlePrev = () => goToIndex(activeIndex - 1);
  const handleNext = () => goToIndex(activeIndex + 1);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return;
    const dx = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;

    if (Math.abs(dx) >= Math.max(DRAG_THRESHOLD_PX, SWIPE_THRESHOLD_PX)) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    } else if (e.key === "Escape" && liftedId) {
      e.preventDefault();
      setLiftedId(null);
    }
  };

  return (
    <div ref={deckStageRef} className="space-y-6">
      {/* Project Selector Tabs (clean non-overlapping navigation) */}
      <div className="flex flex-wrap items-center gap-2">
        {projects.map((p, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => goToIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                active
                  ? "bg-[#FF6A00] text-[#09090B] border-[#FF6A00] font-semibold"
                  : "bg-[#111114] text-neutral-300 border-white/15 hover:border-[#FF6A00]/60 hover:text-white"
              }`}
            >
              {p.number} · {p.title}
            </button>
          );
        })}
      </div>

      {/* Single Active 3D Slide Stage (Zero Overlap) */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Project Showcase Deck"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStartXRef.current = null;
        }}
        style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
        className="relative w-full overflow-x-clip py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00] rounded-xl touch-pan-y"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeProject.id}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, x: direction * 40, rotateY: direction * -6 }
            }
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: direction * -40, rotateY: direction * 6 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformStyle: "preserve-3d" }}
            className="mx-auto max-w-2xl"
          >
            <GlassLiftCard
              id={activeProject.id}
              isLifted={isLifted}
              hasAnyLifted={false}
              featured={activeIndex === 0}
              onToggleLift={(id) =>
                setLiftedId((prev) => (prev === id ? null : id))
              }
              ariaLabel={activeProject.title}
              className="p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded ${
                        activeIndex === 0 || isLifted
                          ? "bg-[#FF6A00] text-[#09090B]"
                          : "bg-white/[0.06] border border-white/15 text-neutral-200"
                      }`}
                    >
                      {activeIndex === 0 ? "Featured" : activeProject.number}
                    </span>
                    <span className="text-xs text-neutral-400">
                      {activeProject.category}
                    </span>
                  </div>
                  <span className="text-xs text-neutral-400">
                    {activeProject.statusBadge}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    {activeProject.title}
                  </h3>
                  <p className="text-xs font-medium text-[#FF6A00]">
                    {activeProject.tagline}
                  </p>
                  <p className="text-sm text-neutral-300 leading-relaxed pt-1">
                    {activeProject.shortDescription}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-0.5 rounded bg-white/[0.04] border border-white/15 text-[11px] text-neutral-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDetails(activeProject);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF6A00] text-[#09090B] text-xs font-semibold hover:bg-[#F97316] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
                >
                  <span>Open Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                <div className="flex items-center gap-2">
                  {activeProject.githubUrl && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`View ${activeProject.title} on GitHub`}
                      className="p-2 rounded-lg bg-white/[0.04] border border-white/15 text-neutral-300 hover:text-[#FF6A00] hover:border-[#FF6A00]/60 transition-colors"
                    >
                      <GithubIcon className="h-4 w-4" />
                    </a>
                  )}
                  {activeProject.liveDemoUrl && (
                    <a
                      href={activeProject.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Open live demo for ${activeProject.title}`}
                      className="p-2 rounded-lg bg-white/[0.04] border border-white/15 text-neutral-300 hover:text-[#FF6A00] hover:border-[#FF6A00]/60 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </GlassLiftCard>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls & Dot Indicators */}
      <div className="flex items-center justify-between gap-4 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous project"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111114] border border-white/15 text-xs font-medium text-neutral-300 hover:border-[#FF6A00] hover:text-[#FF6A00] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Prev</span>
        </button>

        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Select project slide"
        >
          {projects.map((p, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${p.title}`}
                onClick={() => goToIndex(idx)}
                className={`h-2 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00] ${
                  active
                    ? "w-6 bg-[#FF6A00]"
                    : "w-2 bg-neutral-700 hover:bg-neutral-500"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next project"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111114] border border-white/15 text-xs font-medium text-neutral-300 hover:border-[#FF6A00] hover:text-[#FF6A00] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
