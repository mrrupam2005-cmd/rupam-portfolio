"use client";

import React, { useState } from "react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { ProjectItem } from "@/data/projects";
import { GlassLiftCard } from "@/components/glass-lift-card";

interface ProjectCardProps {
  project: ProjectItem;
  featured?: boolean;
  isLifted?: boolean;
  hasAnyLifted?: boolean;
  onToggleLift?: (id: string) => void;
  onOpenDetails: (project: ProjectItem) => void;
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

export function ProjectCard({
  project,
  featured = false,
  isLifted: controlledIsLifted,
  hasAnyLifted: controlledHasAnyLifted,
  onToggleLift,
  onOpenDetails,
}: ProjectCardProps) {
  const [localLifted, setLocalLifted] = useState(false);

  const isControlled =
    typeof controlledIsLifted === "boolean" && typeof onToggleLift === "function";
  const isLifted = isControlled ? controlledIsLifted : localLifted;
  const hasAnyLifted = isControlled
    ? Boolean(controlledHasAnyLifted)
    : localLifted;

  const handleToggle = (id: string) => {
    if (isControlled && onToggleLift) {
      onToggleLift(id);
    } else {
      setLocalLifted((prev) => !prev);
    }
  };

  return (
    <GlassLiftCard
      id={project.id}
      isLifted={isLifted}
      hasAnyLifted={hasAnyLifted}
      featured={featured}
      onToggleLift={handleToggle}
      ariaLabel={project.title}
      className="p-6 sm:p-7 flex flex-col justify-between gap-6"
    >
      <div className="space-y-4">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded ${
                featured || isLifted
                  ? "bg-[#FF6A00] text-[#09090B]"
                  : "bg-white/[0.06] border border-white/15 text-neutral-300"
              }`}
            >
              {featured ? "Featured" : project.number}
            </span>
            <span className="text-xs text-neutral-400">
              {project.category}
            </span>
          </div>
          <span className="text-xs text-neutral-400">
            {project.statusBadge}
          </span>
        </div>

        {/* Title & Description */}
        <div className="space-y-2">
          <h3
            className={`text-xl sm:text-2xl font-extrabold tracking-tight transition-colors ${
              isLifted
                ? "text-[#FF6A00]"
                : "text-white group-hover:text-[#FF6A00]"
            }`}
          >
            {project.title}
          </h3>
          <p className="text-xs font-medium text-[#FF6A00]">{project.tagline}</p>
          <p className="text-sm text-neutral-300 leading-relaxed pt-1">
            {project.shortDescription}
          </p>
        </div>

        {/* Tech Chips */}
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 rounded bg-white/[0.04] border border-white/15 text-[11px] text-neutral-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Controls */}
      <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetails(project);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF6A00] text-[#09090B] text-xs font-semibold hover:bg-[#F97316] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00]"
        >
          <span>Open Case Study</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-2">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`View ${project.title} on GitHub`}
              className="p-2 rounded-lg bg-white/[0.04] border border-white/15 text-neutral-300 hover:text-[#FF6A00] hover:border-[#FF6A00]/60 transition-colors"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
          )}
          {project.liveDemoUrl && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Open live demo for ${project.title}`}
              className="p-2 rounded-lg bg-white/[0.04] border border-white/15 text-neutral-300 hover:text-[#FF6A00] hover:border-[#FF6A00]/60 transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </GlassLiftCard>
  );
}
