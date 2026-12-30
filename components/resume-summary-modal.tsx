"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, GraduationCap, ArrowRight } from "lucide-react";
import { CONTACT_INFO } from "@/data/contact";
import { PROJECTS_DATA } from "@/data/projects";
import { SKILLS_DATA } from "@/data/skills";
import { EXPERIENCE_DATA } from "@/data/experience";

const emptySubscribe = () => () => {};
function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface ResumeSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResumeSummaryModal({
  isOpen,
  onClose,
}: ResumeSummaryModalProps) {
  const isClient = useIsClient();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKey);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  const frontendSkills = SKILLS_DATA.filter((s) => s.category === "frontend")
    .map((s) => s.name)
    .join(", ");
  const languageSkills = SKILLS_DATA.filter((s) => s.category === "languages")
    .map((s) => s.name)
    .join(", ");

  const cleanRoles = EXPERIENCE_DATA.filter(
    (e) => !/\blnc\b/i.test(`${e.id} ${e.role} ${e.organization}`)
  );

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Rupam Mandal Curriculum Vitae Summary"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm -z-10"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-2xl max-h-[85dvh] overflow-y-auto rounded-xl bg-[#111114] border border-neutral-800/80 p-6 sm:p-8 space-y-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-neutral-800/80 pb-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF6A00]">
                  CURRICULUM VITAE // SUMMARY
                </span>
                <h3 className="text-2xl font-extrabold tracking-tight text-white mt-1">
                  {CONTACT_INFO.name}
                </h3>
                <p className="text-sm text-neutral-400 flex items-center gap-2 mt-1">
                  <span>{CONTACT_INFO.role}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#FF6A00]" />
                    {CONTACT_INFO.location}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close resume modal"
                className="p-2 rounded-lg bg-[#09090B] border border-neutral-800/80 text-neutral-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 text-sm">
              <div className="p-4 rounded-lg bg-[#09090B] border border-neutral-800/80 space-y-1">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#FF6A00]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Education</span>
                </div>
                <p className="font-semibold text-white">
                  Sister Nivedita University
                </p>
                <p className="text-xs text-neutral-400">
                  B.Tech — Computer Science and Engineering (2nd Year Student)
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                  TECHNICAL STACK
                </h4>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  <strong className="text-white">Frontend:</strong> {frontendSkills}
                  <br />
                  <strong className="text-white">Languages:</strong> {languageSkills}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                  FEATURED PROJECTS
                </h4>
                <ul className="space-y-1.5 text-xs text-neutral-300">
                  {PROJECTS_DATA.map((p) => (
                    <li key={p.id}>
                      <strong className="text-white">{p.title}</strong> — {p.tagline}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                  EXPERIENCE &amp; LEADERSHIP
                </h4>
                <ul className="space-y-1.5 text-xs text-neutral-300">
                  {cleanRoles.map((r) => (
                    <li key={r.id}>
                      <strong className="text-white">
                        {r.role}
                        {r.showOrgInTitle ? ` — ${r.organization}` : ""}
                      </strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-3">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                  document
                    .getElementById("contact")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF6A00] text-[#09090B] text-xs font-semibold hover:bg-[#F97316] transition-colors"
              >
                <span>Request Full PDF via Contact</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-xs font-mono uppercase tracking-wider text-neutral-400 hover:text-white"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
