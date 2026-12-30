"use client";

import React from "react";

export function Hero3DFallback() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full flex items-center justify-center relative pointer-events-none select-none"
    >
      {/* Outer Subtle Ambient Ring */}
      <div className="relative h-48 w-48 sm:h-64 sm:w-64 rounded-full border border-white/10 flex items-center justify-center animate-[pulse_4s_ease-in-out_infinite]">
        {/* Secondary Concentric Accent Ring */}
        <div className="h-36 w-36 sm:h-48 sm:w-48 rounded-full border border-[rgba(255,118,47,0.25)] flex items-center justify-center" />

        {/* Center Glowing Core */}
        <div className="absolute h-20 w-20 sm:h-28 sm:w-28 rounded-full bg-gradient-to-tr from-[#FF762F]/20 via-[#FF762F]/5 to-transparent blur-xl" />

        {/* Technical Orbit Indicators */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-[#FF762F] shadow-[0_0_8px_#FF762F]" />
        <div className="absolute bottom-2 right-4 h-1.5 w-1.5 rounded-full bg-white/40" />
      </div>
    </div>
  );
}
