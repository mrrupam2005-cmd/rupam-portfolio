"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

function subscribePointerCoarse(cb: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(pointer: coarse)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function useIsCoarsePointer(): boolean {
  return useSyncExternalStore(
    subscribePointerCoarse,
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches,
    () => false
  );
}

interface GlassLiftCardProps {
  id: string;
  isLifted: boolean;
  hasAnyLifted: boolean;
  featured?: boolean;
  onToggleLift: (id: string) => void;
  ariaLabel?: string;
  className?: string;
  children: React.ReactNode;
}

const LIFT_SPRING = {
  type: "spring" as const,
  stiffness: 280,
  damping: 26,
  mass: 0.85,
};

const INTERACTIVE_SELECTOR =
  "input, textarea, select, option, label, button, a, [data-no-lift='true']";

/**
 * Dismisses the currently lifted card on Escape or outside pointer tap,
 * unless a modal dialog is currently open above it.
 */
export function useGlassLiftDismiss(
  liftedId: string | null,
  onDismiss: () => void,
  containerRef: React.RefObject<HTMLElement | null>,
  paused = false
) {
  useEffect(() => {
    if (!liftedId || paused) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onDismiss();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const target = e.target as Node | null;
      if (target && !container.contains(target)) {
        onDismiss();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [liftedId, onDismiss, containerRef, paused]);
}

/**
 * Group-scoped lift state hook so lifting a card in one section
 * never interferes with cards in other sections.
 */
export function useGlassLiftGroup(paused = false) {
  const [activeLiftId, setActiveLiftId] = useState<string | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);

  const dismiss = useCallback(() => setActiveLiftId(null), []);
  const toggleLift = useCallback((id: string) => {
    setActiveLiftId((prev) => (prev === id ? null : id));
  }, []);

  useGlassLiftDismiss(activeLiftId, dismiss, groupRef, paused);

  return {
    activeLiftId,
    setActiveLiftId,
    toggleLift,
    dismiss,
    groupRef,
  };
}

export function GlassLiftCard({
  id,
  isLifted,
  hasAnyLifted,
  featured = false,
  onToggleLift,
  ariaLabel,
  className = "",
  children,
}: GlassLiftCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();
  const isReceded = hasAnyLifted && !isLifted;

  const animateState =
    prefersReducedMotion || isCoarsePointer
      ? {
          opacity: isReceded ? 0.55 : 1,
          y: isLifted ? -6 : 0,
          scale: isLifted ? 1.015 : isReceded ? 0.98 : 1,
        }
      : isLifted
      ? {
          z: 44,
          y: -12,
          scale: 1.03,
          rotateX: 2.5,
          opacity: 1,
        }
      : isReceded
      ? {
          z: -20,
          y: 4,
          scale: 0.97,
          rotateX: 0,
          opacity: 0.55,
        }
      : {
          z: 0,
          y: 0,
          scale: 1,
          rotateX: 0,
          opacity: 1,
        };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    const target = e.target as HTMLElement | null;
    if (target && target.closest(INTERACTIVE_SELECTOR)) {
      return;
    }
    onToggleLift(id);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggleLift(id);
    }
  };

  return (
    <motion.article
      role="button"
      tabIndex={0}
      aria-pressed={isLifted}
      aria-label={ariaLabel}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      animate={animateState}
      transition={prefersReducedMotion ? { duration: 0 } : LIFT_SPRING}
      style={{
        zIndex: isLifted ? 40 : isReceded ? 5 : 10,
        transformStyle: isCoarsePointer ? undefined : "preserve-3d",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        touchAction: "pan-y",
        willChange: "transform, opacity",
        boxShadow: isLifted
          ? "0 28px 66px rgba(0,0,0,0.88), 0 10px 28px rgba(255,106,0,0.18), inset 0 1px 0 rgba(255,255,255,0.28)"
          : featured
          ? "0 14px 34px rgba(0,0,0,0.72), inset 0 1px 0 rgba(255,255,255,0.16)"
          : "0 10px 26px rgba(0,0,0,0.60), inset 0 1px 0 rgba(255,255,255,0.12)",
      }}
      className={cn(
        "relative group rounded-xl bg-[#111114] border cursor-pointer transition-colors touch-pan-y focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6A00] overflow-hidden",
        isLifted
          ? "border-[#FF6A00] ring-1 ring-[#FF6A00]/55"
          : featured
          ? "border-[#FF6A00]/75 hover:border-[#FF6A00]"
          : "border-white/15 hover:border-[#FF6A00]/65",
        className
      )}
    >
      {/* Translucent Glass-over-Glass Tint Layer */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-xl bg-white/[0.035] transition-opacity duration-200",
          isLifted ? "opacity-100" : "opacity-80 group-hover:opacity-100"
        )}
      />

      {/* Soft Top-Left Specular Highlight Gradient */}
      <div
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 24%, rgba(255,106,0,0.07) 46%, transparent 68%)",
        }}
        className={cn(
          "pointer-events-none absolute inset-0 rounded-xl transition-opacity duration-200",
          isLifted ? "opacity-100" : "opacity-65 group-hover:opacity-95"
        )}
      />

      {/* Orange Sheen Rim on Active / Hover */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-[1px] rounded-[11px] border transition-colors duration-200",
          isLifted
            ? "border-[#FF6A00]/45"
            : "border-white/[0.06] group-hover:border-[#FF6A00]/30"
        )}
      />

      {/* Card Body */}
      <div className="relative z-10 h-full">{children}</div>
    </motion.article>
  );
}
