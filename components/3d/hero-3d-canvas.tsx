"use client";

import React, { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Hero3DFallback } from "./hero-3d-fallback";

// Lazy load 3D Scene with dynamic import and ssr: false
const Hero3DScene = dynamic(
  () => import("./hero-3d-scene").then((mod) => mod.Hero3DScene),
  {
    ssr: false,
    loading: () => <Hero3DFallback />,
  }
);

const emptySubscribe = () => () => {};

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function checkReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Hero3DCanvas() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const hasWebGL = useSyncExternalStore(
    emptySubscribe,
    checkWebGLSupport,
    () => false
  );

  const reducedMotion = useSyncExternalStore(
    emptySubscribe,
    checkReducedMotion,
    () => false
  );

  if (!isClient || !hasWebGL) {
    return <Hero3DFallback />;
  }

  return (
    <div
      aria-hidden="true"
      className="w-full h-full relative overflow-visible"
    >
      <Hero3DScene reducedMotion={reducedMotion} />
    </div>
  );
}
