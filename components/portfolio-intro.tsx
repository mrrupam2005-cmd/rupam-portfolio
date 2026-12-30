"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Volume2, VolumeX } from "lucide-react";

const REPLAY_EVENT = "rupam:replay-intro";

interface WebAudioHandle {
  ctx: AudioContext;
  masterGain: GainNode;
}

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

export function triggerPortfolioIntroReplay() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(REPLAY_EVENT));
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wx: number;
  wy: number;
  tx: number;
  ty: number;
  size: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
}

const NEON_STREAKS = [
  { id: "st-1", top: "14%", width: 96, color: "#EC4899", delay: 0.6, dur: 4.8 },
  { id: "st-2", top: "21%", width: 140, color: "#22D3EE", delay: 1.1, dur: 4.5 },
  { id: "st-3", top: "28%", width: 82, color: "#3B82F6", delay: 2.0, dur: 3.9 },
  { id: "st-4", top: "36%", width: 170, color: "#EC4899", delay: 3.8, dur: 2.3 },
  { id: "st-5", top: "44%", width: 118, color: "#22D3EE", delay: 4.05, dur: 2.1 },
  { id: "st-6", top: "53%", width: 196, color: "#3B82F6", delay: 4.2, dur: 1.95 },
  { id: "st-7", top: "62%", width: 134, color: "#EC4899", delay: 4.3, dur: 2.15 },
  { id: "st-8", top: "70%", width: 90, color: "#22D3EE", delay: 2.9, dur: 3.1 },
  { id: "st-9", top: "77%", width: 152, color: "#EC4899", delay: 1.5, dur: 4.4 },
  { id: "st-10", top: "84%", width: 108, color: "#3B82F6", delay: 4.15, dur: 2.25 },
];

const PARTICLE_PALETTE = ["#A855F7", "#EC4899", "#3B82F6", "#22D3EE"];

function downsamplePoints(
  pts: Array<{ x: number; y: number }>,
  maxCount: number
): Array<{ x: number; y: number }> {
  if (pts.length <= maxCount) return pts;
  const result: Array<{ x: number; y: number }> = [];
  const step = pts.length / maxCount;
  for (let i = 0; i < maxCount; i++) {
    result.push(pts[Math.floor(i * step)]);
  }
  return result;
}

function sampleTextPoints(
  text: string,
  width: number,
  height: number,
  step: number,
  fontSize: number
): Array<{ x: number; y: number }> {
  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const ctx = off.getContext("2d");
  if (!ctx) return [];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.fillText(text, width / 2, height / 2);

  const img = ctx.getImageData(0, 0, width, height).data;
  const points: Array<{ x: number; y: number }> = [];

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = img[(y * width + x) * 4 + 3];
      if (alpha > 130) {
        points.push({ x, y });
      }
    }
  }
  return points;
}

function NeonCyberCarSvg() {
  /*
   * CUSTOM IMAGE SWAP:
   * To replace this inline SVG with your own transparent PNG, place your asset at:
   *   public/images/intro-car.png
   * and render <img src="/images/intro-car.png" alt="" className="w-full h-auto" />
   * inside this component.
   */
  return (
    <div className="relative w-[300px] sm:w-[440px] md:w-[540px] select-none pointer-events-none">
      {/* Ground ambient reflection glow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-3 left-10 right-14 h-5 rounded-full bg-gradient-to-r from-[#A855F7]/20 via-[#3B82F6]/25 to-[#22D3EE]/35 blur-md"
      />

      {/* Glowing cyan headlight cone projecting forward (right) */}
      <div
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(90deg, rgba(34,211,238,0.85) 0%, rgba(34,211,238,0.28) 38%, rgba(59,130,246,0.08) 72%, transparent 100%)",
          clipPath: "polygon(0 45%, 100% 8%, 100% 92%, 0 55%)",
        }}
        className="absolute top-[41%] left-[92%] w-[240px] sm:w-[340px] h-[54px] -translate-y-1/2 pointer-events-none"
      />

      {/* Rear red-magenta taillight trail projecting left */}
      <div
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(270deg, rgba(236,72,153,0.75) 0%, rgba(239,68,68,0.35) 35%, transparent 100%)",
        }}
        className="absolute top-[48%] right-[95%] w-[110px] sm:w-[160px] h-[6px] -translate-y-1/2 blur-[1px] pointer-events-none"
      />

      <svg
        viewBox="0 0 560 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.9)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cyberRoof" x1="40" y1="30" x2="500" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="48%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id="cyberBodyDark" x1="45" y1="78" x2="520" y2="145" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="55%" stopColor="#111827" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <linearGradient id="cyberGlass" x1="150" y1="38" x2="430" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="45%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="cyanEdge" x1="250" y1="70" x2="545" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0" />
            <stop offset="65%" stopColor="#22D3EE" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#67E8F9" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="285" cy="158" rx="228" ry="10" fill="#000000" fillOpacity="0.72" />

        {/* Upper angular brushed-metal cabin & hood wedge (facing right) */}
        <polygon
          points="56,74 286,28 524,84 522,94 52,86"
          fill="url(#cyberRoof)"
        />

        {/* Lower matte stealth armored hull */}
        <polygon
          points="50,86 526,92 522,126 488,136 458,136 446,112 396,112 382,138 176,138 162,112 110,112 96,136 56,132"
          fill="url(#cyberBodyDark)"
        />

        {/* Sharp metallic crease highlight along body */}
        <polyline
          points="52,86 524,92"
          stroke="url(#cyanEdge)"
          strokeWidth="2"
        />

        {/* Smoked angular side windows */}
        <polygon
          points="158,76 284,36 426,74 422,84 154,82"
          fill="url(#cyberGlass)"
        />
        {/* Window pillars */}
        <line x1="285" y1="35" x2="281" y2="83" stroke="#090D16" strokeWidth="5" />
        <line x1="364" y1="56" x2="361" y2="83" stroke="#090D16" strokeWidth="4" />

        {/* Front wheel arch flare */}
        <polygon
          points="376,138 394,104 452,104 468,138 456,138 444,112 400,112 388,138"
          fill="#07090F"
        />
        {/* Rear wheel arch flare */}
        <polygon
          points="90,136 106,104 166,104 182,138 170,138 158,112 112,112 100,136"
          fill="#07090F"
        />

        {/* Rear Wheel */}
        <g>
          <circle cx="136" cy="134" r="28" fill="#0B0E14" stroke="#1E293B" strokeWidth="3" />
          <circle cx="136" cy="134" r="18" fill="#111827" stroke="#334155" strokeWidth="1.5" />
          <circle cx="136" cy="134" r="5" fill="#22D3EE" fillOpacity="0.65" />
          <line x1="136" y1="116" x2="136" y2="152" stroke="#1F2937" strokeWidth="2.5" />
          <line x1="118" y1="134" x2="154" y2="134" stroke="#1F2937" strokeWidth="2.5" />
          <line x1="123" y1="121" x2="149" y2="147" stroke="#1F2937" strokeWidth="2" />
          <line x1="149" y1="121" x2="123" y2="147" stroke="#1F2937" strokeWidth="2" />
        </g>

        {/* Front Wheel */}
        <g>
          <circle cx="422" cy="134" r="28" fill="#0B0E14" stroke="#1E293B" strokeWidth="3" />
          <circle cx="422" cy="134" r="18" fill="#111827" stroke="#334155" strokeWidth="1.5" />
          <circle cx="422" cy="134" r="5" fill="#22D3EE" fillOpacity="0.65" />
          <line x1="422" y1="116" x2="422" y2="152" stroke="#1F2937" strokeWidth="2.5" />
          <line x1="404" y1="134" x2="440" y2="134" stroke="#1F2937" strokeWidth="2.5" />
          <line x1="409" y1="121" x2="435" y2="147" stroke="#1F2937" strokeWidth="2" />
          <line x1="435" y1="121" x2="409" y2="147" stroke="#1F2937" strokeWidth="2" />
        </g>

        {/* Glowing Cyan LED Headlight Bar (Front Right) */}
        <rect x="514" y="84" width="16" height="5" rx="2" fill="#ECFEFF" />
        <rect x="506" y="82" width="24" height="9" rx="4" fill="#22D3EE" fillOpacity="0.55" />

        {/* Rear Magenta-Red LED Taillight Bar */}
        <rect x="48" y="80" width="10" height="5" rx="1.5" fill="#FB7185" />
        <rect x="44" y="78" width="16" height="9" rx="3" fill="#EC4899" fillOpacity="0.45" />
      </svg>
    </div>
  );
}

export function PortfolioIntro() {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(true);
  const [runId, setRunId] = useState(0);
  const [activeLockup, setActiveLockup] = useState<"WELCOME" | "RUPAM" | null>(
    null
  );
  const [isExiting, setIsExiting] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<WebAudioHandle | null>(null);

  const cleanupAudio = useCallback(() => {
    const handle = audioRef.current;
    audioRef.current = null;
    if (!handle) return;
    try {
      handle.masterGain.gain.setTargetAtTime(0, handle.ctx.currentTime, 0.03);
      void handle.ctx.close().catch(() => {});
    } catch {
      // Ignore cleanup errors on already-closed contexts
    }
  }, []);

  const ensureAudioStarted = useCallback(
    async (playCue: boolean): Promise<boolean> => {
      const Ctor = getAudioContextCtor();
      if (!Ctor) return false;
      try {
        let handle = audioRef.current;
        if (!handle || handle.ctx.state === "closed") {
          const ctx = new Ctor();
          const masterGain = ctx.createGain();
          masterGain.gain.value = 0.0001;
          masterGain.connect(ctx.destination);

          // Subtle synthesized warm obsidian synth drone + high shimmer
          const oscLow = ctx.createOscillator();
          oscLow.type = "triangle";
          oscLow.frequency.value = 65.41; // C2 warm sub
          const lowFilter = ctx.createBiquadFilter();
          lowFilter.type = "lowpass";
          lowFilter.frequency.value = 260;
          oscLow.connect(lowFilter);
          lowFilter.connect(masterGain);
          oscLow.start();

          const oscHigh = ctx.createOscillator();
          oscHigh.type = "sine";
          oscHigh.frequency.value = 261.63; // C4 soft harmonic
          const highGain = ctx.createGain();
          highGain.gain.value = 0.18;
          oscHigh.connect(highGain);
          highGain.connect(masterGain);
          oscHigh.start();

          handle = { ctx, masterGain };
          audioRef.current = handle;
        }

        if (handle.ctx.state === "suspended") {
          await handle.ctx.resume();
        }
        if (handle.ctx.state !== "running") {
          return false;
        }
        if (playCue) {
          handle.masterGain.gain.setTargetAtTime(
            0.09,
            handle.ctx.currentTime,
            0.12
          );
        }
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const handleToggleMute = () => {
    if (isMuted) {
      void ensureAudioStarted(true).then((started) => {
        if (started) {
          setIsMuted(false);
        }
      });
    } else {
      const handle = audioRef.current;
      if (handle) {
        try {
          handle.masterGain.gain.setTargetAtTime(
            0.0001,
            handle.ctx.currentTime,
            0.06
          );
        } catch {
          // Ignore gain adjustment errors
        }
      }
      setIsMuted(true);
    }
  };

  const handleSkip = useCallback(() => {
    cleanupAudio();
    setIsMuted(true);
    setIsVisible(false);
  }, [cleanupAudio]);

  // Listen for Replay Intro button clicks from footer
  useEffect(() => {
    const handleReplay = () => {
      cleanupAudio();
      setIsMuted(true);
      setIsExiting(false);
      setActiveLockup(null);
      setRunId((prev) => prev + 1);
      setIsVisible(true);
    };
    window.addEventListener(REPLAY_EVENT, handleReplay);
    return () => {
      window.removeEventListener(REPLAY_EVENT, handleReplay);
    };
  }, [cleanupAudio]);

  // Escape key immediately skips intro
  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible, handleSkip]);

  // ~12.2s Choreography Timeline:
  // 0.0s - 4.2s: Slow car cruise with cyan beam
  // 4.2s - 6.2s: Fast burst off right + lingering neon streaks
  // 6.2s - 9.2s: Particles gather into "WELCOME"
  // 9.2s - 11.4s: Morph into "RUPAM MANDAL" + mirror reflection
  // 11.4s - 12.2s: Smooth fade-out into main portfolio
  useEffect(() => {
    if (!isVisible) return;

    if (prefersReducedMotion) {
      const tLock = window.setTimeout(() => setActiveLockup("RUPAM"), 60);
      const tExit = window.setTimeout(() => setIsExiting(true), 900);
      const tDone = window.setTimeout(() => setIsVisible(false), 1400);
      return () => {
        window.clearTimeout(tLock);
        window.clearTimeout(tExit);
        window.clearTimeout(tDone);
      };
    }

    const tWelcome = window.setTimeout(() => setActiveLockup("WELCOME"), 6900);
    const tRupam = window.setTimeout(() => setActiveLockup("RUPAM"), 9200);
    const tExit = window.setTimeout(() => setIsExiting(true), 11400);
    const tDone = window.setTimeout(() => {
      cleanupAudio();
      setIsVisible(false);
    }, 12250);

    const canvas = canvasRef.current;
    let rafId = 0;
    let isDisposed = false;

    if (canvas) {
      const width = Math.max(320, Math.min(window.innerWidth - 32, 920));
      const height = Math.max(180, Math.min(window.innerHeight * 0.44, 300));
      const isNarrow = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const isCompact = width < 520;
        const step = isCompact ? 5 : 4;
        const maxParticles = isCompact ? 520 : 860;
        const welcomeSize = isCompact ? 42 : 70;
        const rupamSize = isCompact ? 34 : 64;

        const welcomePts = downsamplePoints(
          sampleTextPoints("WELCOME", width, height, step, welcomeSize),
          maxParticles
        );
        const rupamPts = downsamplePoints(
          sampleTextPoints("RUPAM MANDAL", width, height, step, rupamSize),
          maxParticles
        );

        const count = Math.min(
          maxParticles,
          Math.max(welcomePts.length, rupamPts.length, 1)
        );

        const particles: Particle[] = Array.from({ length: count }, (_, i) => {
          const wp = welcomePts[i % Math.max(1, welcomePts.length)] || {
            x: width / 2,
            y: height / 2,
          };
          const np = rupamPts[i % Math.max(1, rupamPts.length)] || {
            x: width / 2,
            y: height / 2,
          };

          const ratio = Math.min(1, Math.max(0, np.x / Math.max(1, width)));
          const colorIdx = Math.min(
            PARTICLE_PALETTE.length - 1,
            Math.floor(ratio * PARTICLE_PALETTE.length)
          );

          const spreadAngle = ((i * 137.5) % 360) * (Math.PI / 180);
          const startX = -40 + ((i * 37) % Math.max(120, width * 0.45));
          const startY =
            height * 0.5 + Math.sin(spreadAngle) * (height * 0.38);

          return {
            x: startX,
            y: startY,
            vx: Math.cos(spreadAngle) * 1.4,
            vy: Math.sin(spreadAngle) * 1.1,
            wx: wp.x,
            wy: wp.y,
            tx: np.x,
            ty: np.y,
            size: i % 5 === 0 ? 2.2 : 1.6,
            color: PARTICLE_PALETTE[colorIdx],
          };
        });

        const sparks: Spark[] = Array.from({ length: 36 }, (_, i) => ({
          x: (i * 97) % width,
          y: (i * 53) % height,
          vx: 0.4 + (i % 5) * 0.14,
          vy: ((i % 3) - 1) * 0.2,
          size: i % 4 === 0 ? 2.4 : 1.4,
          color: PARTICLE_PALETTE[i % PARTICLE_PALETTE.length],
          alpha: 0.4 + (i % 5) * 0.1,
        }));

        const startTime = performance.now();

        const renderFrame = (now: number) => {
          if (isDisposed || document.hidden) {
            rafId = 0;
            return;
          }
          const elapsed = now - startTime;
          ctx.clearRect(0, 0, width, height);

          // Particle canvas active: 5.8s -> 11.4s
          if (elapsed >= 5800 && elapsed <= 11450) {
            let globalAlpha = 1;
            if (elapsed < 6250) {
              globalAlpha = (elapsed - 5800) / 450;
            } else if (elapsed > 10600) {
              globalAlpha = Math.max(0, 1 - (elapsed - 10600) / 800);
            }

            const t1 = Math.min(1, Math.max(0, (elapsed - 5950) / 1550));
            const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
            const e1 = easeOut(t1);

            const t2 = Math.min(1, Math.max(0, (elapsed - 8800) / 950));
            const e2 =
              t2 < 0.5
                ? 4 * t2 * t2 * t2
                : 1 - Math.pow(-2 * t2 + 2, 3) / 2;

            ctx.globalAlpha = Math.max(0, Math.min(1, globalAlpha));

            for (let i = 0; i < particles.length; i++) {
              const p = particles[i];
              const swirl = Math.sin(t2 * Math.PI) * 16;
              const wx = p.x + (p.wx - p.x) * e1;
              const wy = p.y + (p.wy - p.y) * e1;
              const px = wx + (p.tx - wx) * e2 + p.vx * swirl;
              const py = wy + (p.ty - wy) * e2 + p.vy * swirl;

              ctx.fillStyle = p.color;
              ctx.fillRect(px, py, p.size, p.size);
            }

            for (let s = 0; s < sparks.length; s++) {
              const sp = sparks[s];
              sp.x = (sp.x + sp.vx) % width;
              sp.y = (sp.y + sp.vy + height) % height;
              ctx.globalAlpha = Math.max(
                0,
                Math.min(1, globalAlpha * sp.alpha)
              );
              ctx.fillStyle = sp.color;
              ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
            }
          }

          if (elapsed < 11600) {
            rafId = window.requestAnimationFrame(renderFrame);
          }
        };

        const handleVisibilityChange = () => {
          if (document.hidden) {
            if (rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          } else if (!rafId && !isDisposed) {
            rafId = window.requestAnimationFrame(renderFrame);
          }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        if (!document.hidden) {
          rafId = window.requestAnimationFrame(renderFrame);
        }

        return () => {
          isDisposed = true;
          document.removeEventListener(
            "visibilitychange",
            handleVisibilityChange
          );
          window.clearTimeout(tWelcome);
          window.clearTimeout(tRupam);
          window.clearTimeout(tExit);
          window.clearTimeout(tDone);
          if (rafId) window.cancelAnimationFrame(rafId);
          cleanupAudio();
        };
      }
    }

    return () => {
      isDisposed = true;
      window.clearTimeout(tWelcome);
      window.clearTimeout(tRupam);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
      if (rafId) window.cancelAnimationFrame(rafId);
      cleanupAudio();
    };
  }, [isVisible, prefersReducedMotion, runId, cleanupAudio]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key={`car-intro-${runId}`}
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio Car & Neon Particle Intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: isExiting ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 min-h-dvh z-[9999] flex items-center justify-center bg-[#05050A] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] overflow-hidden select-none"
        >
          {/* Ambient deep purple/cyan horizon glow */}
          <div
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 70% 45% at 50% 54%, rgba(168,85,247,0.14) 0%, rgba(59,130,246,0.10) 45%, rgba(34,211,238,0.06) 70%, transparent 100%)",
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Top-Right Controls: Mute/Unmute Audio + Skip Intro */}
          <div className="absolute top-[max(1.25rem,env(safe-area-inset-top))] right-[max(1.25rem,env(safe-area-inset-right))] z-40 flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={!isMuted}
              aria-label={isMuted ? "Unmute intro audio" : "Mute intro audio"}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.05] border border-white/15 font-mono text-[11px] uppercase tracking-wider text-neutral-200 hover:border-[#A855F7] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]"
            >
              {isMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-neutral-400" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>Sound On</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.05] border border-white/15 font-mono text-[11px] uppercase tracking-wider text-neutral-200 hover:border-[#22D3EE] hover:text-[#22D3EE] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
            >
              <span>Skip Intro</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* STAGE 1 (0.0s - 1.3s): Horizontal Neon Speed Streaks */}
          {!prefersReducedMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              {NEON_STREAKS.map((streak) => (
                <motion.div
                  key={streak.id}
                  initial={{ x: "-25vw", opacity: 0, scaleX: 0.5 }}
                  animate={{
                    x: ["-25vw", "20vw", "125vw"],
                    opacity: [0, 0.95, 0],
                    scaleX: [0.5, 1.5, 0.4],
                  }}
                  transition={{
                    duration: streak.dur,
                    delay: streak.delay,
                    times: [0, 0.45, 1],
                    ease: ["linear", [0.85, 0, 0.15, 1]],
                  }}
                  style={{
                    top: streak.top,
                    width: `${streak.width}px`,
                    backgroundColor: streak.color,
                    boxShadow: `0 0 12px ${streak.color}`,
                    willChange: "transform, opacity",
                  }}
                  className="absolute left-0 h-[4px] sm:h-[5px] rounded-xs"
                />
              ))}
            </div>
          )}

          {/* STAGE 1 (0.0s - 6.2s): Cybertruck Drive-By (4.2s Slow Cruise -> 2.0s Burst) */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              initial={{ x: "-55vw", opacity: 0.3 }}
              animate={{
                x: ["-55vw", "-2vw", "128vw"],
                opacity: [0.3, 1, 1],
              }}
              transition={{
                duration: 6.2,
                times: [0, 0.677, 1],
                ease: ["linear", [0.85, 0, 0.15, 1]],
              }}
              style={{ willChange: "transform, opacity" }}
              className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2 flex justify-center z-20"
            >
              <NeonCyberCarSvg />
            </motion.div>
          )}

          {/* STAGE 2 (1.0s - 2.8s): Neon Canvas Particle Wave + Gradient Text & Reflection */}
          <div className="relative z-30 flex flex-col items-center justify-center px-4 w-full">
            {!prefersReducedMotion && (
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="pointer-events-none block"
              />
            )}

            {/* Sharp Gradient Typography + Mirror Reflection Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
              <AnimatePresence mode="wait">
                {activeLockup === "WELCOME" && (
                  <motion.div
                    key="lockup-welcome"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.04 }}
                    transition={{ duration: 0.16 }}
                    className="flex flex-col items-center"
                  >
                    <p
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, #A855F7 0%, #EC4899 35%, #3B82F6 68%, #22D3EE 100%)",
                        textShadow:
                          "0 0 28px rgba(168,85,247,0.45), 0 0 42px rgba(34,211,238,0.28)",
                      }}
                      className="text-4xl sm:text-6xl md:text-7xl font-black tracking-[0.12em] bg-clip-text text-transparent"
                    >
                      WELCOME
                    </p>
                  </motion.div>
                )}

                {activeLockup === "RUPAM" && (
                  <motion.div
                    key="lockup-rupam"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="relative flex flex-col items-center"
                  >
                    {/* Main Glowing Gradient Lockup */}
                    <p
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, #A855F7 0%, #EC4899 35%, #3B82F6 68%, #22D3EE 100%)",
                        filter:
                          "drop-shadow(0 0 22px rgba(168,85,247,0.42)) drop-shadow(0 0 34px rgba(34,211,238,0.28))",
                      }}
                      className="text-3xl sm:text-5xl md:text-6xl font-black tracking-[0.06em] bg-clip-text text-transparent leading-none"
                    >
                      RUPAM MANDAL
                    </p>

                    {/* Subtle Mirror Reflection Underneath */}
                    <p
                      aria-hidden="true"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, #A855F7 0%, #EC4899 35%, #3B82F6 68%, #22D3EE 100%)",
                        transform: "scaleY(-1)",
                        maskImage:
                          "linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,0.45) 100%)",
                        WebkitMaskImage:
                          "linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,0.45) 100%)",
                      }}
                      className="text-3xl sm:text-5xl md:text-6xl font-black tracking-[0.06em] bg-clip-text text-transparent leading-none opacity-30 blur-[0.8px] select-none -mt-1"
                    >
                      RUPAM MANDAL
                    </p>

                    <span className="mt-3 font-mono text-[11px] sm:text-xs uppercase tracking-[0.26em] text-neutral-300/90">
                      Frontend Engineer · 3D &amp; Systems
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
