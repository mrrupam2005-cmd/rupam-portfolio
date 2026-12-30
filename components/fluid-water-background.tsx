"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface FluidParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const PARTICLE_COLORS = ["#A855F7", "#22D3EE", "#FF6A00"];
const SIM_MAX_DIM = 220;
const DAMPING = 0.982;
const MAX_PARTICLES = 160;

/**
 * Generates an offscreen canvas containing a dark obsidian matte surface
 * speckled with photorealistic condensation beads & water droplets.
 */
function createDropletSubstrateCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Base dark matte gradient
  const baseGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.35,
    width * 0.05,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  baseGrad.addColorStop(0, "#14161D");
  baseGrad.addColorStop(0.55, "#0B0C10");
  baseGrad.addColorStop(1, "#060609");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle matte micro-grain & ambient condensation mist
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 160; i++) {
    const gx = rand() * width;
    const gy = rand() * height;
    const gr = 0.6 + rand() * 1.3;
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(255,255,255,0.014)" : "rgba(168,85,247,0.014)";
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle condensation beads & water droplets (sparse density for card readability)
  const dropletCount = Math.min(72, Math.max(32, Math.floor((width * height) / 15000)));

  for (let i = 0; i < dropletCount; i++) {
    const tier = rand();
    const rx =
      tier < 0.66
        ? 1.8 + rand() * 2.6
        : tier < 0.92
        ? 4.6 + rand() * 5.2
        : 10.5 + rand() * 8.5;
    const ry = rx * (0.86 + rand() * 0.28);
    const x = rand() * width;
    const y = rand() * height;
    const angle = (rand() - 0.5) * 0.35;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // 1. Contact drop shadow below-right of bead
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.beginPath();
    ctx.ellipse(rx * 0.14, ry * 0.2, rx * 1.05, ry * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Refractive droplet body
    const bodyGrad = ctx.createRadialGradient(
      -rx * 0.28,
      -ry * 0.28,
      rx * 0.08,
      0,
      0,
      Math.max(rx, ry)
    );
    bodyGrad.addColorStop(0, "rgba(255, 255, 255, 0.14)");
    bodyGrad.addColorStop(0.45, "rgba(32, 36, 48, 0.55)");
    bodyGrad.addColorStop(0.82, "rgba(10, 12, 18, 0.82)");
    bodyGrad.addColorStop(1, "rgba(140, 210, 255, 0.22)");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Lower-right caustic internal rim (refracted light exit)
    ctx.strokeStyle =
      i % 5 === 0
        ? "rgba(255, 106, 0, 0.24)"
        : i % 3 === 0
        ? "rgba(34, 211, 238, 0.26)"
        : "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = Math.max(0.7, rx * 0.11);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.92, ry * 0.92, 0, 0.25, Math.PI * 0.85);
    ctx.stroke();

    // 4. Crisp top-left specular catchlight dot
    ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
    ctx.beginPath();
    ctx.ellipse(
      -rx * 0.36,
      -ry * 0.36,
      Math.max(0.6, rx * 0.2),
      Math.max(0.5, ry * 0.16),
      -0.4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }

  return canvas;
}

const VERTEX_SHADER_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  varying vec2 v_uv;
  uniform sampler2D u_dropletTex;
  uniform sampler2D u_waveTex;
  uniform vec2 u_texel;
  uniform vec2 u_cursor;
  uniform float u_cursorEnergy;

  void main() {
    vec2 sampleUv = vec2(v_uv.x, 1.0 - v_uv.y);

    // Central difference normal from 2-buffer wave height texture
    float hL = texture2D(u_waveTex, sampleUv - vec2(u_texel.x, 0.0)).r;
    float hR = texture2D(u_waveTex, sampleUv + vec2(u_texel.x, 0.0)).r;
    float hU = texture2D(u_waveTex, sampleUv - vec2(0.0, u_texel.y)).r;
    float hD = texture2D(u_waveTex, sampleUv + vec2(0.0, u_texel.y)).r;

    vec2 grad = vec2(hL - hR, hU - hD);
    vec2 refractedUv = clamp(sampleUv + grad * 0.095, 0.002, 0.998);

    // Subtle chromatic dispersion along strong ripple crests
    float waveSlope = length(grad);
    float r = texture2D(u_dropletTex, clamp(refractedUv + grad * 0.012, 0.002, 0.998)).r;
    float g = texture2D(u_dropletTex, refractedUv).g;
    float b = texture2D(u_dropletTex, clamp(refractedUv - grad * 0.012, 0.002, 0.998)).b;
    vec3 color = vec3(r, g, b);

    // Specular caustic highlight on liquid wave crests (cyan / violet / orange accents)
    vec3 lightDir = normalize(vec3(-0.45, -0.55, 1.0));
    vec3 normal = normalize(vec3(grad.x * 3.8, grad.y * 3.8, 1.0));
    float spec = pow(max(dot(normal, lightDir), 0.0), 18.0);
    float fresnel = clamp(waveSlope * 4.2, 0.0, 1.0);

    vec3 rippleTint = mix(
      vec3(0.133, 0.827, 0.933), // #22D3EE cyan
      vec3(0.659, 0.333, 0.969), // #A855F7 purple
      clamp(v_uv.x * 0.8 + grad.x * 2.0, 0.0, 1.0)
    );
    rippleTint = mix(rippleTint, vec3(1.0, 0.416, 0.0), clamp(spec * 0.65, 0.0, 0.55));

    color += rippleTint * fresnel * 0.28;
    color += vec3(0.88, 0.96, 1.0) * (spec - 0.12) * fresnel * 0.42;

    // Soft radial cursor liquid sheen
    float distCursor = distance(v_uv, vec2(u_cursor.x, 1.0 - u_cursor.y));
    float cursorGlow = exp(-distCursor * 6.5) * u_cursorEnergy * 0.14;
    color += vec3(0.133, 0.827, 0.933) * cursorGlow;

    gl_FragColor = vec4(color, 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function FluidWaterBackground() {
  const prefersReducedMotion = useReducedMotion();
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const pCanvas = particleCanvasRef.current;
    if (!glCanvas || !pCanvas) return;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    const isCoarseOrNarrow =
      viewW < 768 ||
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches);
    const isLowPower =
      (typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 2) ||
      viewW < 360;
    const dpr = Math.min(window.devicePixelRatio || 1, isCoarseOrNarrow ? 1.5 : 2);

    // Particle overlay context
    const pCtx = pCanvas.getContext("2d");

    // Droplet substrate texture (generated once on mount / resize)
    let texW = Math.min(1024, Math.max(512, Math.floor(viewW * 0.75)));
    let texH = Math.min(1024, Math.max(512, Math.floor(viewH * 0.75)));
    let dropletCanvas = createDropletSubstrateCanvas(texW, texH);

    // 2-buffer wave propagation grids (lighter on mobile/narrow viewports)
    const maxDim = isCoarseOrNarrow ? 140 : SIM_MAX_DIM;
    const aspect = viewW / Math.max(1, viewH);
    const simW = aspect >= 1 ? maxDim : Math.max(84, Math.round(maxDim * aspect));
    const simH = aspect >= 1 ? Math.max(84, Math.round(maxDim / aspect)) : maxDim;
    let bufA = new Float32Array(simW * simH);
    let bufB = new Float32Array(simW * simH);
    const waveBytes = new Uint8Array(simW * simH);

    const stampRipple = (
      normX: number,
      normY: number,
      radiusCells: number,
      strength: number,
      ringOnly = false
    ) => {
      const cx = Math.floor(normX * simW);
      const cy = Math.floor(normY * simH);
      const rSq = radiusCells * radiusCells;
      const innerSq = Math.max(0, (radiusCells - 2.2) * (radiusCells - 2.2));

      for (let dy = -radiusCells; dy <= radiusCells; dy++) {
        const y = cy + dy;
        if (y <= 1 || y >= simH - 2) continue;
        for (let dx = -radiusCells; dx <= radiusCells; dx++) {
          const x = cx + dx;
          if (x <= 1 || x >= simW - 2) continue;
          const dSq = dx * dx + dy * dy;
          if (dSq > rSq) continue;
          if (ringOnly && dSq < innerSq) continue;
          const falloff = ringOnly
            ? 1 - Math.abs(Math.sqrt(dSq) - (radiusCells - 1.1)) / 2.2
            : 1 - Math.sqrt(dSq) / Math.max(1, radiusCells);
          const idx = y * simW + x;
          bufA[idx] = Math.max(-1, Math.min(1, bufA[idx] + strength * Math.max(0, falloff)));
        }
      }
    };

    // Initialize WebGL context (skip heavy shader pass on reduced-motion / ultra-low-power)
    const gl =
      !prefersReducedMotion && !isLowPower
        ? glCanvas.getContext("webgl", {
            alpha: false,
            antialias: false,
            depth: false,
            stencil: false,
            powerPreference: "low-power",
          })
        : null;

    let program: WebGLProgram | null = null;
    let dropletTex: WebGLTexture | null = null;
    let waveTex: WebGLTexture | null = null;
    let quadBuf: WebGLBuffer | null = null;
    let uTexelLoc: WebGLUniformLocation | null = null;
    let uCursorLoc: WebGLUniformLocation | null = null;
    let uCursorEnergyLoc: WebGLUniformLocation | null = null;

    if (gl && !prefersReducedMotion) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);

          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.useProgram(program);

            quadBuf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
              gl.STATIC_DRAW
            );
            const aPos = gl.getAttribLocation(program, "a_pos");
            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

            dropletTex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, dropletTex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dropletCanvas);
            gl.uniform1i(gl.getUniformLocation(program, "u_dropletTex"), 0);

            waveTex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, waveTex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            waveBytes.fill(128);
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.LUMINANCE,
              simW,
              simH,
              0,
              gl.LUMINANCE,
              gl.UNSIGNED_BYTE,
              waveBytes
            );
            gl.uniform1i(gl.getUniformLocation(program, "u_waveTex"), 1);

            uTexelLoc = gl.getUniformLocation(program, "u_texel");
            uCursorLoc = gl.getUniformLocation(program, "u_cursor");
            uCursorEnergyLoc = gl.getUniformLocation(program, "u_cursorEnergy");
            gl.uniform2f(uTexelLoc, 1 / simW, 1 / simH);
          } else {
            gl.deleteProgram(program);
            program = null;
          }
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    }

    const gl2dFallback = !program ? glCanvas.getContext("2d") : null;

    const resize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;

      const capW = Math.min(Math.floor(viewW * dpr), 1920);
      const capH = Math.min(Math.floor(viewH * dpr), 1200);
      glCanvas.width = capW;
      glCanvas.height = capH;
      pCanvas.width = capW;
      pCanvas.height = capH;

      if (gl && program) {
        gl.viewport(0, 0, capW, capH);
      } else if (gl2dFallback) {
        texW = Math.min(1024, Math.max(512, Math.floor(viewW * 0.75)));
        texH = Math.min(1024, Math.max(512, Math.floor(viewH * 0.75)));
        dropletCanvas = createDropletSubstrateCanvas(texW, texH);
        gl2dFallback.drawImage(dropletCanvas, 0, 0, capW, capH);
      }
      if (pCtx) {
        pCtx.setTransform(capW / Math.max(1, viewW), 0, 0, capH / Math.max(1, viewH), 0, 0);
      }
    };

    resize();

    // Reduced motion or low-power device: render clean static droplet canvas once and exit
    if (prefersReducedMotion || isLowPower) {
      if (gl2dFallback) {
        gl2dFallback.drawImage(dropletCanvas, 0, 0, glCanvas.width, glCanvas.height);
      }
      window.addEventListener("resize", resize);
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    // Cursor fluid state (smoothed via lerp + throttled spawn)
    let targetX = viewW * 0.5;
    let targetY = viewH * 0.45;
    let smoothX = targetX;
    let smoothY = targetY;
    let cursorEnergy = 0;
    let lastMoveStamp = 0;
    let lastSpawnAt = 0;
    let colorCycle = 0;

    const particles: FluidParticle[] = [];
    const fallbackRings: Array<{ x: number; y: number; r: number; alpha: number }> = [];

    const spawnFluidParticles = (
      px: number,
      py: number,
      vx: number,
      vy: number,
      count: number,
      radialBurst = false
    ) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) {
          particles.shift();
        }
        const angle = radialBurst
          ? (i / count) * Math.PI * 2 + (i % 3) * 0.15
          : Math.atan2(vy, vx) + ((i % 5) - 2) * 0.42;
        const speed = radialBurst
          ? 1.4 + (i % 4) * 0.75
          : Math.min(3.4, 0.5 + Math.hypot(vx, vy) * 0.14 + (i % 3) * 0.25);

        particles.push({
          x: px + (Math.cos(angle) * (radialBurst ? 6 : 2)),
          y: py + (Math.sin(angle) * (radialBurst ? 6 : 2)),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: radialBurst ? 42 + (i % 16) : 34 + (i % 18),
          size: radialBurst ? 2.2 + (i % 3) * 0.7 : 1.6 + (i % 3) * 0.6,
          color: PARTICLE_COLORS[(colorCycle++) % PARTICLE_COLORS.length],
        });
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveStamp < 16) return;
      lastMoveStamp = now;

      const dx = e.clientX - targetX;
      const dy = e.clientY - targetY;
      targetX = e.clientX;
      targetY = e.clientY;
      cursorEnergy = Math.min(1, cursorEnergy + 0.32);

      const speed = Math.hypot(dx, dy);
      if (speed > 2) {
        stampRipple(
          targetX / Math.max(1, viewW),
          targetY / Math.max(1, viewH),
          4,
          Math.min(0.65, 0.16 + speed * 0.012)
        );
        if (now - lastSpawnAt > 24) {
          lastSpawnAt = now;
          spawnFluidParticles(targetX, targetY, dx, dy, speed > 22 ? 3 : 2, false);
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      cursorEnergy = 1;
      stampRipple(targetX / Math.max(1, viewW), targetY / Math.max(1, viewH), 8, 0.95, true);
      stampRipple(targetX / Math.max(1, viewW), targetY / Math.max(1, viewH), 4, -0.55, false);
      spawnFluidParticles(targetX, targetY, 0, 0, 16, true);
      if (gl2dFallback) {
        fallbackRings.push({ x: targetX, y: targetY, r: 8, alpha: 0.75 });
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("resize", resize);

    let rafId = 0;
    let ambientTimer = 0;
    let isDisposed = false;

    // Seed initial subtle ambient ripple so water feels alive immediately
    stampRipple(0.32, 0.38, 6, 0.45, true);
    stampRipple(0.68, 0.62, 5, 0.38, true);

    const tick = (now: number) => {
      if (isDisposed || document.hidden) {
        rafId = 0;
        return;
      }

      // Smooth cursor interpolation (lerp)
      smoothX += (targetX - smoothX) * 0.16;
      smoothY += (targetY - smoothY) * 0.16;
      cursorEnergy *= 0.95;

      // Subtle periodic raindrop ambient ripple (~2.4s)
      if (now - ambientTimer > 2400) {
        ambientTimer = now;
        const ax = 0.15 + ((now * 0.00037) % 0.7);
        const ay = 0.15 + ((now * 0.00061) % 0.7);
        stampRipple(ax, ay, 4, 0.32, true);
      }

      // 2-buffer wave propagation
      for (let y = 1; y < simH - 1; y++) {
        const row = y * simW;
        for (let x = 1; x < simW - 1; x++) {
          const idx = row + x;
          const val =
            ((bufA[idx - 1] + bufA[idx + 1] + bufA[idx - simW] + bufA[idx + simW]) *
              0.5 -
              bufB[idx]) *
            DAMPING;
          bufB[idx] = val;
        }
      }
      const swap = bufA;
      bufA = bufB;
      bufB = swap;

      if (gl && program && waveTex) {
        for (let i = 0; i < waveBytes.length; i++) {
          const v = Math.round((bufA[i] * 0.5 + 0.5) * 255);
          waveBytes[i] = v < 0 ? 0 : v > 255 ? 255 : v;
        }
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, waveTex);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          simW,
          simH,
          gl.LUMINANCE,
          gl.UNSIGNED_BYTE,
          waveBytes
        );
        if (uCursorLoc) {
          gl.uniform2f(
            uCursorLoc,
            smoothX / Math.max(1, viewW),
            smoothY / Math.max(1, viewH)
          );
        }
        if (uCursorEnergyLoc) {
          gl.uniform1f(uCursorEnergyLoc, cursorEnergy);
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (gl2dFallback) {
        gl2dFallback.drawImage(
          dropletCanvas,
          0,
          0,
          glCanvas.width,
          glCanvas.height
        );
        const scaleX = glCanvas.width / Math.max(1, viewW);
        for (let i = fallbackRings.length - 1; i >= 0; i--) {
          const ring = fallbackRings[i];
          ring.r += 3.2;
          ring.alpha *= 0.94;
          if (ring.alpha < 0.03) {
            fallbackRings.splice(i, 1);
            continue;
          }
          gl2dFallback.strokeStyle = `rgba(34, 211, 238, ${ring.alpha})`;
          gl2dFallback.lineWidth = 1.5 * scaleX;
          gl2dFallback.beginPath();
          gl2dFallback.arc(ring.x * scaleX, ring.y * scaleX, ring.r * scaleX, 0, Math.PI * 2);
          gl2dFallback.stroke();
        }
      }

      // Update & render glowing AI fluid swirl particles
      if (pCtx) {
        pCtx.clearRect(0, 0, viewW, viewH);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += 1;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          const curlAngle =
            Math.sin(p.x * 0.012 + now * 0.0012) +
            Math.cos(p.y * 0.012 - now * 0.001);
          p.vx = p.vx * 0.95 + Math.cos(curlAngle) * 0.08;
          p.vy = p.vy * 0.95 + Math.sin(curlAngle) * 0.08;
          p.x += p.vx;
          p.y += p.vy;

          const t = p.life / p.maxLife;
          const alpha = (1 - t) * 0.85;
          pCtx.globalAlpha = alpha;
          pCtx.fillStyle = p.color;
          pCtx.beginPath();
          pCtx.arc(p.x, p.y, p.size * (1 - t * 0.35), 0, Math.PI * 2);
          pCtx.fill();
        }
        pCtx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId && !isDisposed) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (!document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      isDisposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", resize);
      if (gl) {
        if (dropletTex) gl.deleteTexture(dropletTex);
        if (waveTex) gl.deleteTexture(waveTex);
        if (quadBuf) gl.deleteBuffer(quadBuf);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-auto bg-[#09090B] overflow-hidden"
    >
      {/* WebGL Water Refraction + Droplet Substrate Layer */}
      <canvas
        ref={glCanvasRef}
        className="absolute inset-0 h-full w-full opacity-35"
      />
      {/* Fluid Swirl Particle Layer (Purple / Cyan / Orange) */}
      <canvas
        ref={particleCanvasRef}
        className="absolute inset-0 h-full w-full opacity-40 pointer-events-none"
      />
    </div>
  );
}
