"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { FloatingArtifact } from "./floating-artifact";

interface Hero3DSceneProps {
  reducedMotion?: boolean;
}

export function Hero3DScene({ reducedMotion = false }: Hero3DSceneProps) {
  return (
    <div className="w-full h-full relative pointer-events-none select-none">
      <Canvas
        camera={{ position: [0, 0, 5.8], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          depth: true,
        }}
        className="pointer-events-auto"
      >
        {/* ================================================================
            LIGHTING SYSTEM (Subtle Orange Rim + Metallic Reflections)
            ================================================================ */}
        <ambientLight intensity={0.6} color="#ffffff" />

        {/* Primary Key Light (Crisp Metallic Definition) */}
        <directionalLight
          position={[-3, 4, 3.5]}
          intensity={1.4}
          color="#ffffff"
        />

        {/* Signature Orange Accent Rim Light */}
        <pointLight
          position={[2.8, 2.2, 2.5]}
          intensity={5.0}
          distance={12}
          color="#FF762F"
        />

        {/* Bottom Orange Ambient Bounce */}
        <pointLight
          position={[-1.5, -2.5, 1.5]}
          intensity={2.2}
          distance={8}
          color="#FF762F"
        />

        {/* Subtle Cool Fill Light */}
        <pointLight
          position={[0, 0, -3]}
          intensity={1.0}
          distance={6}
          color="#38bdf8"
        />

        {/* The 3D Geometric Artifact */}
        <Suspense fallback={null}>
          <FloatingArtifact reducedMotion={reducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  );
}
