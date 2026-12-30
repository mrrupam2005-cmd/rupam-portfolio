"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

interface CodeCell {
  /** Grid normalized position (0..1) */
  nx: number;
  ny: number;
  /** Base screen coordinates relative to canvas CSS dimensions */
  x: number;
  y: number;
  /** 3D sculptural depth (0 = deep background, 1 = foreground focal ridge) */
  depth: number;
  /** Original pixel luminance (0..1) */
  luminance: number;
  /** Edge strength for preserving glasses, eyes, hair, collar (0..1) */
  edge: number;
  /** Base fill color RGB components */
  r: number;
  g: number;
  b: number;
  /** Base alpha (0..1) */
  alpha: number;
  /** Character index into code stream */
  charIndex: number;
  /** Font scale multiplier */
  sizeScale: number;
  /** Whether glyph should render bold (structural edges / highlights) */
  bold: boolean;
  /** Deterministic phase for subtle living shimmer */
  phase: number;
  /** Intro depth scatter vector */
  scatterX: number;
  scatterY: number;
}

interface FloatingToken {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  text: string;
  color: string;
  alpha: number;
  size: number;
  phase: number;
}

interface CodeTypographyPortraitProps {
  src?: string;
  alt?: string;
  className?: string;
}

// Curated authentic code stream used to sculpt the portrait
const CODE_SOURCE =
  "const RupamMandal = async ({ ui, code, craft }: PortfolioProps): Promise<Experience> => { " +
  "export interface Developer { name: 'Rupam Mandal'; role: 'Frontend'; stack: ['Next.js', 'React', 'TypeScript', 'Tailwind']; } " +
  "function renderDigitalSculpture(pixel: RGBA, depth: number): Token { " +
  "if (pixel.luminance > 0.72) return { glyph: '#', glow: true, layer: depth * 1.4 }; " +
  "const matrix = new Float32Array([0.98, 0.04, 0.76, 1.0, 0xFF, 0x76, 0x2F]); " +
  "return <Canvas ref={sculptureRef} dpr={[1, 2]} shader='kinetic-code' />; } " +
  "while (building) { innovate(); refine(typography); optimize(fps => 60); } " +
  "// Debuggers United • Sister Nivedita University • B.Tech CSE • 01011001 ";

const FLOATING_TOKENS = [
  "{ }",
  "</>",
  "=>",
  "0xFF",
  "const",
  "UI",
  "TSX",
  "::",
  "01",
  "fn()",
  "[]",
  "&&",
  "#FF762F",
  "async",
  "div",
];

const emptySubscribe = () => () => {};

function getReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Deterministic hash (0..1) to avoid non-pure Math.random during render */
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Ease-out expo for snappy yet cinematic zoom deceleration */
function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/** Smoothstep interpolation */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Maps sampled photo pixel + Sobel edge into our Orange / Blue / Violet / White
 * 3D code-sculpture color palette while faithfully preserving facial structure.
 */
function mapPortraitPalette(
  r: number,
  g: number,
  b: number,
  lum: number,
  edge: number,
  nx: number,
  ny: number
): {
  cr: number;
  cg: number;
  cb: number;
  alpha: number;
  depth: number;
  sizeScale: number;
  bold: boolean;
} {
  const warmth = (r - b) / 255; // positive = skin/warm tones, negative = blue studio rim
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC;

  // Radial face-center prominence for 3D sculptural z-depth
  const dx = nx - 0.44;
  const dy = ny - 0.36;
  const faceProximity = Math.max(0, 1 - Math.hypot(dx * 1.25, dy * 1.1) * 1.45);

  let cr = 255;
  let cg = 118;
  let cb = 47;
  let alpha = 0.2;
  let sizeScale = 1;
  let bold = false;

  // 1. Crisp neutral highlights (white shirt collar, teeth, eye catchlights)
  if (lum > 0.72 && saturation < 0.24) {
    cr = 250;
    cg = 250;
    cb = 255;
    alpha = 0.72 + (lum - 0.72) * 0.95;
    sizeScale = 1.08;
    bold = true;
  }
  // 2. Warm skin tones & bright warm highlights (face, glasses nose bridge, neck, ear)
  else if (warmth > 0.06 && lum > 0.16) {
    if (lum > 0.66) {
      // Peak skin highlights: luminous peach-white & bright signature orange
      const mix = smoothstep(0.66, 0.92, lum);
      cr = 255;
      cg = Math.round(138 + mix * 102);
      cb = Math.round(74 + mix * 145);
      alpha = 0.75 + mix * 0.22;
      sizeScale = 1.06;
      bold = true;
    } else if (lum > 0.38) {
      // Mid skin tones: vibrant #FF762F to warm amber-orange
      const mix = smoothstep(0.38, 0.66, lum);
      cr = 255;
      cg = Math.round(104 + mix * 38);
      cb = Math.round(38 + mix * 36);
      alpha = 0.56 + mix * 0.24;
      sizeScale = 0.98 + mix * 0.08;
      bold = edge > 0.22;
    } else {
      // Deeper warm shadows (jawline contour, beard transition, neck shadow)
      cr = 224;
      cg = 94;
      cb = 52;
      alpha = 0.34 + lum * 0.65;
      sizeScale = 0.88;
      bold = edge > 0.25;
    }
  }
  // 3. Cool blue / violet studio halo & lens reflections (background rim + blue tint on glasses)
  else if (warmth < -0.04 && lum > 0.07) {
    const isBrightBlue = lum > 0.24;
    if (isBrightBlue) {
      // Electric blue & cyan-violet highlights (glasses lens glare + rim halo)
      const violetMix = smoothstep(0.35, 0.85, nx);
      cr = Math.round(70 + violetMix * 85);
      cg = Math.round(145 - violetMix * 35);
      cb = 255;
      alpha = Math.min(0.88, 0.36 + lum * 0.85);
      sizeScale = 0.94 + edge * 0.14;
      bold = edge > 0.26;
    } else {
      // Deep cobalt / indigo studio backdrop glow
      const violetShift = hash2d(Math.round(nx * 80), Math.round(ny * 80));
      cr = violetShift > 0.5 ? 112 : 59;
      cg = violetShift > 0.5 ? 86 : 130;
      cb = 246;
      alpha = 0.16 + lum * 1.1;
      sizeScale = 0.84;
    }
  }
  // 4. Dark structural features (glasses frames, pupils, eyebrows, hair, blazer)
  else {
    if (edge > 0.16) {
      // Strong edges around glasses frame, eyes, hair contour, lapels:
      // Render crisp violet-indigo/slate structural glyphs so frames & features stay sharp
      const warmEdge = faceProximity > 0.35 && warmth >= -0.02;
      if (warmEdge) {
        cr = 196;
        cg = 122;
        cb = 255; // Sculptural violet accent along facial contours
      } else {
        cr = 139;
        cg = 148;
        cb = 248; // Cool violet-blue contour
      }
      alpha = Math.min(0.68, 0.26 + edge * 0.65);
      sizeScale = 0.92;
      bold = edge > 0.32;
    } else if (lum > 0.045) {
      // Dark hair interior, pupils, suit fabric
      cr = 109;
      cg = 94;
      cb = 198;
      alpha = 0.12 + lum * 0.9;
      sizeScale = 0.78;
    } else {
      // Deep outer void: ultra-subtle dark ambient glyphs
      cr = 88;
      cg = 76;
      cb = 156;
      alpha = 0.055;
      sizeScale = 0.72;
    }
  }

  // Boost structural clarity slightly near eyes/glasses/smile zone
  if (edge > 0.2 && faceProximity > 0.3) {
    alpha = Math.min(0.96, alpha + edge * 0.14);
  }

  const depth = Math.min(
    1,
    Math.max(0.05, lum * 0.62 + faceProximity * 0.35 + edge * 0.15)
  );

  return { cr, cg, cb, alpha, depth, sizeScale, bold };
}

export function CodeTypographyPortrait({
  src = "/images/rupam-portrait.webp",
  alt = "Rupam Mandal - Animated Code Typography Portrait",
  className = "",
}: CodeTypographyPortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellsRef = useRef<CodeCell[]>([]);
  const particlesRef = useRef<FloatingToken[]>([]);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const introStartRef = useRef<number | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const totalPausedMsRef = useRef<number>(0);

  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const reducedMotion = useSyncExternalStore(
    emptySubscribe,
    getReducedMotion,
    () => false
  );

  const handleReplay = () => {
    if (reducedMotion) return;
    introStartRef.current = null;
    totalPausedMsRef.current = 0;
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let rafId: number | null = null;
    let isVisibleInViewport = true;
    let isTabActive = !document.hidden;
    let loadedImg: HTMLImageElement | null = null;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let baseFontSize = 7;
    let lastDrawTime = 0;

    const buildParticles = (w: number, h: number, isMobile: boolean) => {
      const count = isMobile ? 14 : 34;
      const palette = [
        "#FF762F",
        "#FF9A5A",
        "#60A5FA",
        "#3B82F6",
        "#A78BFA",
        "#8B5CF6",
        "#FFFFFF",
      ];
      const next: FloatingToken[] = [];
      for (let i = 0; i < count; i++) {
        const s1 = hash2d(i, 11);
        const s2 = hash2d(i, 29);
        const s3 = hash2d(i, 47);
        const s4 = hash2d(i, 73);
        next.push({
          x: s1 * w,
          y: s2 * h,
          z: 0.35 + s3 * 0.9,
          vx: (s4 - 0.5) * 0.22,
          vy: -0.14 - s3 * 0.28,
          text: FLOATING_TOKENS[i % FLOATING_TOKENS.length],
          color: palette[i % palette.length],
          alpha: 0.16 + s3 * 0.34,
          size: (isMobile ? 8 : 9) + s4 * 4,
          phase: s1 * Math.PI * 2,
        });
      }
      particlesRef.current = next;
    };

    const samplePortraitGrid = () => {
      if (!loadedImg || width <= 0 || height <= 0) return;

      const isMobile = width < 320 || window.innerWidth < 640;
      const stepX = isMobile ? 6.6 : 5.4;
      const stepY = isMobile ? 7.6 : 6.2;
      baseFontSize = isMobile ? 7.4 : 6.4;

      const cols = Math.max(24, Math.floor(width / stepX));
      const rows = Math.max(28, Math.floor(height / stepY));

      // Draw photo into offscreen sampling canvas matching exact cover+top framing
      const offscreen = document.createElement("canvas");
      offscreen.width = cols;
      offscreen.height = rows;
      const octx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = "high";

      const imgW = loadedImg.naturalWidth;
      const imgH = loadedImg.naturalHeight;
      const targetAspect = width / height;
      const srcAspect = imgW / imgH;

      let sx = 0;
      let sy = 0;
      let sw = imgW;
      let sh = imgH;

      if (srcAspect > targetAspect) {
        sw = imgH * targetAspect;
        // Subtle 0.44 horizontal bias centers Rupam's face & shoulders naturally
        sx = (imgW - sw) * 0.44;
      } else {
        sh = imgW / targetAspect;
        sy = 0; // object-top preservation
      }

      octx.drawImage(loadedImg, sx, sy, sw, sh, 0, 0, cols, rows);
      const { data } = octx.getImageData(0, 0, cols, rows);

      // Compute luminance buffer for Sobel edge detection
      const lums = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        const idx = i * 4;
        lums[i] =
          (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) /
          255;
      }

      const cells: CodeCell[] = [];
      let streamCursor = 0;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col;
          const idx = i * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = lums[i];

          // Sobel gradient magnitude for facial contours, glasses & collar
          let edge = 0;
          if (col > 0 && col < cols - 1 && row > 0 && row < rows - 1) {
            const gx =
              -lums[(row - 1) * cols + (col - 1)] +
              lums[(row - 1) * cols + (col + 1)] -
              2 * lums[row * cols + (col - 1)] +
              2 * lums[row * cols + (col + 1)] -
              lums[(row + 1) * cols + (col - 1)] +
              lums[(row + 1) * cols + (col + 1)];
            const gy =
              -lums[(row - 1) * cols + (col - 1)] -
              2 * lums[(row - 1) * cols + col] -
              lums[(row - 1) * cols + (col + 1)] +
              lums[(row + 1) * cols + (col - 1)] +
              2 * lums[(row + 1) * cols + col] +
              lums[(row + 1) * cols + (col + 1)];
            edge = Math.min(1, Math.hypot(gx, gy) * 1.45);
          }

          const nx = (col + 0.5) / cols;
          const ny = (row + 0.5) / rows;
          const x = nx * width;
          const y = ny * height;

          const mapped = mapPortraitPalette(r, g, b, lum, edge, nx, ny);

          let charIndex = streamCursor % CODE_SOURCE.length;
          // Advance past spaces on portrait features & edges so facial detail stays solid
          if (CODE_SOURCE[charIndex] === " " && (lum > 0.12 || edge > 0.15)) {
            streamCursor++;
            charIndex = streamCursor % CODE_SOURCE.length;
          }
          streamCursor++;

          const randA = hash2d(col, row);
          const randB = hash2d(row * 3, col * 7);

          cells.push({
            nx,
            ny,
            x,
            y,
            depth: mapped.depth,
            luminance: lum,
            edge,
            r: mapped.cr,
            g: mapped.cg,
            b: mapped.cb,
            alpha: mapped.alpha,
            charIndex: charIndex % CODE_SOURCE.length,
            sizeScale: mapped.sizeScale,
            bold: mapped.bold,
            phase: randA * Math.PI * 2,
            scatterX: (randA - 0.5) * 46,
            scatterY: (randB - 0.5) * 46,
          });
        }
      }

      cellsRef.current = cells;
      buildParticles(width, height, isMobile);
    };

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      width = rect.width;
      height = rect.height;
      const isMobile = width < 320 || window.innerWidth < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      if (loadedImg) {
        samplePortraitGrid();
      }
    };

    const drawFrame = (timestamp: number) => {
      if (cancelled || width <= 0 || height <= 0) return;

      if (introStartRef.current === null) {
        introStartRef.current = timestamp;
      }

      const elapsedMs = reducedMotion
        ? 5000
        : Math.max(0, timestamp - introStartRef.current - totalPausedMsRef.current);
      const elapsedSec = elapsedMs / 1000;

      // Smooth pointer parallax lerp
      const ptr = pointerRef.current;
      ptr.x += (ptr.targetX - ptr.x) * 0.08;
      ptr.y += (ptr.targetY - ptr.y) * 0.08;

      const isMobile = width < 320 || window.innerWidth < 640;
      const introDuration = 1.65; // Quick cinematic zoom-out reveal
      const introProgress = reducedMotion
        ? 1
        : Math.min(1, elapsedSec / introDuration);
      const easedIntro = easeOutExpo(introProgress);

      // Start at extreme 4.8x close-up focused on the eyes/glasses bridge -> zoom out to 1.0x
      const zoom = 1 + (1 - easedIntro) * 3.8;
      const focusX = width * 0.46;
      const focusY = height * 0.34;

      // Subtle living sculptural breathing once settled
      const idleBreath = reducedMotion
        ? 0
        : Math.sin(elapsedSec * 0.85) * 0.008 * easedIntro;
      const effectiveZoom = zoom + idleBreath;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Deep dark obsidian canvas background
      ctx.fillStyle = "#080808";
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle cinematic studio radial backdrop lighting (Orange + Blue + Violet)
      const blueGlow = ctx.createRadialGradient(
        width * 0.25 + ptr.x * 8,
        height * 0.35 + ptr.y * 8,
        10,
        width * 0.25,
        height * 0.35,
        width * 0.85
      );
      blueGlow.addColorStop(0, "rgba(59, 130, 246, 0.12)");
      blueGlow.addColorStop(0.5, "rgba(139, 92, 246, 0.05)");
      blueGlow.addColorStop(1, "rgba(8, 8, 8, 0)");
      ctx.fillStyle = blueGlow;
      ctx.fillRect(0, 0, width, height);

      const orangeGlow = ctx.createRadialGradient(
        width * 0.56 - ptr.x * 10,
        height * 0.4 - ptr.y * 10,
        8,
        width * 0.52,
        height * 0.4,
        width * 0.72
      );
      orangeGlow.addColorStop(0, "rgba(255, 118, 47, 0.11)");
      orangeGlow.addColorStop(0.55, "rgba(255, 118, 47, 0.03)");
      orangeGlow.addColorStop(1, "rgba(8, 8, 8, 0)");
      ctx.fillStyle = orangeGlow;
      ctx.fillRect(0, 0, width, height);

      // 3. Apply cinematic zoom-out camera transform anchored smoothly between focal zone & center
      const anchorX = focusX + (width * 0.5 - focusX) * easedIntro;
      const anchorY = focusY + (height * 0.5 - focusY) * easedIntro;

      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.scale(effectiveZoom, effectiveZoom);
      ctx.translate(-anchorX, -anchorY);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cells = cellsRef.current;
      const scatterStrength = Math.pow(1 - easedIntro, 2);
      const scanWaveY = ((elapsedSec * 0.26) % 1.4) - 0.2;
      const fontFamily =
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

      let lastFont = "";

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];

        // 3D depth parallax offset + intro convergence scatter
        const depthParallax = (c.depth - 0.3) * 9;
        const driftX = reducedMotion
          ? 0
          : Math.sin(elapsedSec * 0.9 + c.phase) * 0.45 * c.depth;
        const driftY = reducedMotion
          ? 0
          : Math.cos(elapsedSec * 0.75 + c.phase) * 0.45 * c.depth;

        const drawX =
          c.x +
          ptr.x * depthParallax +
          c.scatterX * scatterStrength * (1.2 - c.depth * 0.5) +
          driftX;
        const drawY =
          c.y +
          ptr.y * depthParallax +
          c.scatterY * scatterStrength * (1.2 - c.depth * 0.5) +
          driftY;

        // Viewport culling during zoomed-in frames for high FPS
        const screenX = (drawX - anchorX) * effectiveZoom + anchorX;
        const screenY = (drawY - anchorY) * effectiveZoom + anchorY;
        if (
          screenX < -28 ||
          screenX > width + 28 ||
          screenY < -28 ||
          screenY > height + 28
        ) {
          continue;
        }

        // Subtle live code scan pulse & character shimmer
        const distToWave = Math.abs(c.ny - scanWaveY);
        const waveBoost =
          !reducedMotion && distToWave < 0.08
            ? (1 - distToWave / 0.08) * 0.16
            : 0;
        const microPulse = reducedMotion
          ? 0
          : Math.sin(elapsedSec * 2.1 + c.phase) * 0.045;

        const finalAlpha = Math.min(
          1,
          Math.max(0.03, c.alpha + waveBoost + microPulse)
        );

        // Occasional live code glyph mutation on subtle highlights (keeps structure intact)
        let charIdx = c.charIndex;
        if (!reducedMotion && c.luminance > 0.25 && waveBoost > 0.08) {
          const tick = Math.floor(elapsedSec * 4 + c.phase * 3);
          charIdx = (charIdx + tick) % CODE_SOURCE.length;
        }
        const ch = CODE_SOURCE[charIdx];
        if (ch === " ") continue;

        // Quantize font size slightly to minimize expensive ctx.font string switching
        const pxSize =
          Math.round(baseFontSize * c.sizeScale * (1 + waveBoost * 0.35) * 2) / 2;
        const fontStr = `${c.bold ? "700" : "500"} ${pxSize}px ${fontFamily}`;
        if (fontStr !== lastFont) {
          ctx.font = fontStr;
          lastFont = fontStr;
        }

        ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${finalAlpha.toFixed(3)})`;
        ctx.fillText(ch, drawX, drawY);
      }

      ctx.restore();

      // 4. Subtle floating 3D code particles in front/around portrait
      if (!reducedMotion) {
        const particles = particlesRef.current;
        ctx.font = `600 ${isMobile ? 9 : 10}px ${fontFamily}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx + Math.sin(elapsedSec * 0.7 + p.phase) * 0.12;
          p.y += p.vy;

          if (p.y < -20) {
            p.y = height + 20;
            p.x = hash2d(i, Math.floor(elapsedSec)) * width;
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;

          const px = p.x + ptr.x * (p.z * 14);
          const py = p.y + ptr.y * (p.z * 14);
          const pulseAlpha =
            p.alpha *
            (0.65 + 0.35 * Math.sin(elapsedSec * 1.6 + p.phase)) *
            smoothstep(0.25, 1, introProgress);

          if (pulseAlpha <= 0.02) continue;

          ctx.globalAlpha = pulseAlpha;
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, px, py);
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    };

    const tick = (timestamp: number) => {
      if (cancelled || !isVisibleInViewport || !isTabActive) {
        rafId = null;
        return;
      }

      // Lightweight mobile frame pacing (~30fps) after intro settles to conserve battery
      const isMobile = width < 320 || window.innerWidth < 640;
      const inIntro =
        introStartRef.current === null ||
        timestamp - introStartRef.current - totalPausedMsRef.current < 1800;

      if (!isMobile || inIntro || timestamp - lastDrawTime >= 32) {
        lastDrawTime = timestamp;
        drawFrame(timestamp);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (cancelled || reducedMotion) {
        if (!cancelled && loadedImg) {
          drawFrame(performance.now());
        }
        return;
      }
      if (rafId === null && isVisibleInViewport && isTabActive && loadedImg) {
        if (pausedAtRef.current !== null) {
          totalPausedMsRef.current += performance.now() - pausedAtRef.current;
          pausedAtRef.current = null;
        }
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (pausedAtRef.current === null) {
        pausedAtRef.current = performance.now();
      }
    };

    // Load user's authentic portrait photograph
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      if (cancelled) return;
      loadedImg = img;
      setIsLoaded(true);
      resizeCanvas();
      startLoop();
    };
    img.onerror = () => {
      if (cancelled) return;
      setHasError(true);
    };
    img.src = src;

    // ResizeObserver for responsive container fitting across desktop/tablet/mobile
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
      if (loadedImg) {
        if (reducedMotion) {
          drawFrame(performance.now());
        } else {
          startLoop();
        }
      }
    });
    resizeObserver.observe(container);

    // IntersectionObserver pauses animation when scrolled out of Hero viewport
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisibleInViewport = entry?.isIntersecting ?? true;
        if (isVisibleInViewport && isTabActive) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    // Visibility API pauses animation when browser tab becomes inactive
    const handleVisibilityChange = () => {
      isTabActive = !document.hidden;
      if (isTabActive && isVisibleInViewport) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Gentle 3D pointer parallax on desktop
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.targetX = Math.max(-1, Math.min(1, nx));
      pointerRef.current.targetY = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerRef.current.targetX = 0;
      pointerRef.current.targetY = 0;
    };

    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      cancelled = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [src, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full bg-[#080808] overflow-hidden select-none ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Preload / Graceful Fallback Image underneath Canvas */}
      {(!isLoaded || hasError) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover object-top opacity-70"
        />
      )}

      {/* Animated HTML5 Code Typography Canvas */}
      <motion.canvas
        ref={canvasRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoaded && !hasError ? 1 : 0 }}
        transition={{ duration: 0.45, ease: "easeOut" as const }}
        className="block h-full w-full"
      />

      {/* Subtle Replay Trigger (Top-Right inside canvas frame) */}
      {isLoaded && !hasError && !reducedMotion && (
        <button
          type="button"
          onClick={handleReplay}
          title="Replay close-up zoom animation"
          aria-label="Replay portrait zoom animation"
          className="absolute top-3.5 right-6 z-30 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#080808]/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-[#A1A1AA] hover:text-[#FF762F] hover:border-[#FF762F]/40 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF762F]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>REPLAY</span>
        </button>
      )}
    </div>
  );
}
