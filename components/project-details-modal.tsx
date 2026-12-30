"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ExternalLink,
  Check,
  Sparkles,
  AlertCircle,
  Layers,
} from "lucide-react";
import { ProjectItem } from "@/data/projects";

interface ProjectDetailsModalProps {
  project: ProjectItem | null;
  isOpen: boolean;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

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

export function ProjectDetailsModal({
  project,
  isOpen,
  onClose,
}: ProjectDetailsModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Close on Escape key press & lock body scroll while open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && project && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] overflow-y-auto"
        >
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm -z-10"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] as const }}
            className="relative w-full max-w-2xl max-h-[85dvh] overflow-y-auto rounded-3xl bg-[#111114] border border-white/15 p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.9)] space-y-6"
          >
            {/* Top Bar with Number, Badges & Close Button */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#FF6A00]">
                    PROJECT {project.number}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[rgba(255,106,0,0.1)] border border-[rgba(255,106,0,0.25)] text-[#FF6A00] font-mono text-[11px] uppercase tracking-wider">
                    {project.statusBadge}
                  </span>
                  {project.hackathonTrack && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#A1A1AA] font-mono text-[11px]">
                      {project.hackathonTrack}
                    </span>
                  )}
                </div>

                <h3
                  id="modal-project-title"
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
                >
                  {project.title}
                </h3>
                <p className="text-xs sm:text-sm font-mono text-[#A1A1AA]">
                  {project.tagline}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="p-2 rounded-xl bg-[#111114] border border-white/10 text-[#A1A1AA] hover:text-white hover:border-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Concept Notice (if applicable) */}
            {project.isConcept && (
              <div className="p-3.5 rounded-xl bg-[#111114] border border-[rgba(255,106,0,0.3)] flex items-start gap-3 text-xs text-[#A1A1AA]">
                <AlertCircle className="h-4 w-4 text-[#FF6A00] shrink-0 mt-0.5" />
                <p>
                  <strong className="text-white">
                    Product Architecture Concept:
                  </strong>{" "}
                  This project represents an architectural blueprint and B2B
                  healthcare concept exploring automated clinical assistance and
                  workflow intelligence.
                </p>
              </div>
            )}

            {/* Full Overview */}
            <div className="space-y-2">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#71717A]">
                PROJECT OVERVIEW
              </h4>
              <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
                {project.fullOverview}
              </p>
            </div>

            {/* Key Features List */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#71717A] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#FF6A00]" />
                KEY FEATURES &amp; ARCHITECTURE
              </h4>
              <ul className="space-y-2.5">
                {project.keyFeatures.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-300"
                  >
                    <span className="h-4 w-4 rounded-full bg-[rgba(255,106,0,0.15)] border border-[rgba(255,106,0,0.3)] flex items-center justify-center text-[#FF6A00] shrink-0 mt-0.5">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                    <span className="leading-relaxed">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technologies */}
            <div className="space-y-2.5 pt-2">
              <h4 className="text-xs font-mono uppercase tracking-widest text-[#71717A] flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#FF6A00]" />
                TECHNOLOGIES &amp; STACK
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-md bg-[#111114] border border-white/10 text-xs font-mono text-[#A1A1AA]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Modal Footer Links */}
            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#FF6A00] text-[#09090B] transition-all hover:bg-[#F97316] shadow-[0_2px_12px_rgba(255,106,0,0.25)]"
                  >
                    <GithubIcon className="h-4 w-4" />
                    <span>View on GitHub</span>
                  </a>
                )}
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#111114] border border-white/15 text-white transition-all hover:border-white/30"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-[#A1A1AA] hover:text-white transition-colors"
              >
                Close Window
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
