"use client";

import React from "react";
import { CONTACT_INFO } from "@/data/contact";
import { GlassLiftCard, useGlassLiftGroup } from "@/components/glass-lift-card";

const METADATA_ROWS = [
  {
    label: "Role",
    value: "Frontend Developer & UI Engineer",
  },
  {
    label: "Focus",
    value: "Modern Web Interfaces, Interactive Systems & Community",
  },
  {
    label: "Education",
    value: "Sister Nivedita University — B.Tech CSE (2nd Year)",
  },
  {
    label: "Location",
    value: CONTACT_INFO.location,
  },
];

const EDITORIAL_PILLARS = [
  {
    index: "01",
    title: "Frontend Development",
    description:
      "Focused on modern web interfaces, responsive design and interactive digital experiences.",
  },
  {
    index: "02",
    title: "Community Building",
    description:
      "Founder & Director of Debuggers United, working to connect students and technology enthusiasts.",
  },
  {
    index: "03",
    title: "Continuous Learning",
    description:
      "Exploring modern frontend technologies, Web3, AI and software development.",
  },
];

export function About() {
  const {
    activeLiftId: topLiftId,
    toggleLift: toggleTopLift,
    groupRef: topGroupRef,
  } = useGlassLiftGroup();
  const {
    activeLiftId: pillarLiftId,
    toggleLift: togglePillarLift,
    groupRef: pillarsGroupRef,
  } = useGlassLiftGroup();

  return (
    <section
      id="about"
      aria-label="About Me Section"
      className="py-10 sm:py-14 scroll-mt-20 overflow-x-clip touch-pan-y"
    >
      <div className="container-custom">
        <div className="bg-[#111114] border border-white/15 rounded-xl p-6 sm:p-8 lg:p-10 space-y-8">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
              About
            </span>
          </div>

          {/* Top 2 Glass Cards: Bio + Profile Specifications */}
          <div
            ref={topGroupRef}
            style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch overflow-x-clip py-1"
          >
            {/* Left Bio Glass Card */}
            <div className="lg:col-span-7" style={{ transformStyle: "preserve-3d" }}>
              <GlassLiftCard
                id="about-bio"
                isLifted={topLiftId === "about-bio"}
                hasAnyLifted={topLiftId !== null}
                onToggleLift={toggleTopLift}
                ariaLabel="Beyond the Code bio card"
                className="h-full p-6 space-y-5"
              >
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  Beyond the <span className="text-[#FF6A00]">Code.</span>
                </h2>

                <div className="space-y-4 text-sm sm:text-base text-neutral-300 leading-relaxed">
                  <p className="text-white font-medium">
                    I&apos;m Rupam Mandal, a B.Tech Computer Science and
                    Engineering student at Sister Nivedita University and a
                    passionate Frontend Developer.
                  </p>
                  <p>
                    I enjoy transforming ideas into modern, responsive and
                    engaging digital experiences. My interests include frontend
                    engineering, UI development, emerging technologies and
                    building meaningful digital products.
                  </p>
                  <p>
                    Beyond coding, I actively contribute to technology
                    communities, collaborate with developers and help create
                    opportunities for students to learn, connect and grow.
                  </p>
                </div>
              </GlassLiftCard>
            </div>

            {/* Right Key-Value Specifications Sub-Card (Single Stack Row Free) */}
            <div className="lg:col-span-5" style={{ transformStyle: "preserve-3d" }}>
              <GlassLiftCard
                id="about-specs"
                isLifted={topLiftId === "about-specs"}
                hasAnyLifted={topLiftId !== null}
                onToggleLift={toggleTopLift}
                ariaLabel="Profile specifications card"
                className="h-full px-5 py-2 flex flex-col justify-center"
              >
                <dl className="divide-y divide-white/10">
                  {METADATA_ROWS.map((row) => (
                    <div
                      key={row.label}
                      className="py-4 grid grid-cols-12 gap-3 items-baseline"
                    >
                      <dt className="col-span-4 text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                        {row.label}
                      </dt>
                      <dd className="col-span-8 text-xs sm:text-sm font-medium text-white leading-snug">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </GlassLiftCard>
            </div>
          </div>

          {/* 3 Bento Pillars Sub-Cards (Glass-over-Glass + Lift-off Tap) */}
          <div
            ref={pillarsGroupRef}
            style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 overflow-x-clip py-2"
          >
            {EDITORIAL_PILLARS.map((pillar) => {
              const isLifted = pillarLiftId === pillar.index;
              return (
                <GlassLiftCard
                  key={pillar.index}
                  id={pillar.index}
                  isLifted={isLifted}
                  hasAnyLifted={pillarLiftId !== null}
                  onToggleLift={togglePillarLift}
                  ariaLabel={pillar.title}
                  className="p-5 rounded-lg"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#FF6A00]/15 text-[#FF6A00] border border-[#FF6A00]/35">
                        {pillar.index}
                      </span>
                      <h3
                        className={`text-sm font-bold transition-colors ${
                          isLifted ? "text-[#FF6A00]" : "text-white"
                        }`}
                      >
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </GlassLiftCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
