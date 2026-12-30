"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FloatingArtifactProps {
  reducedMotion?: boolean;
}

// Deterministic precomputed orbital particles (pure, no Math.random in render)
const ORBITAL_PARTICLES = Array.from({ length: 24 }).map((_, i) => {
  const radius = 2.4 + ((i * 17) % 19) / 10;
  const theta = (i / 24) * Math.PI * 2;
  const phi = (((i * 13) % 11) / 10 - 0.5) * Math.PI * 0.6;
  return {
    position: [
      radius * Math.cos(theta) * Math.cos(phi),
      radius * Math.sin(phi),
      radius * Math.sin(theta) * Math.cos(phi),
    ] as [number, number, number],
    scale: 0.025 + ((i * 7) % 9) / 250,
  };
});

export function FloatingArtifact({ reducedMotion = false }: FloatingArtifactProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const innerMeshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const secondaryRingRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    timeRef.current += delta;
    const time = timeRef.current;
    const { pointer } = state;

    // Smooth floating movement
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 0.7) * 0.12;

      // Subtle mouse-responsive parallax tracking with smooth lerp damping
      const targetRotX = pointer.y * 0.25;
      const targetRotY = pointer.x * 0.35;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        delta * 2.5
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        delta * 2.5
      );
    }

    // Main faceted geometric artifact rotation
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.22;
      meshRef.current.rotation.x += delta * 0.12;
    }

    // Inner wireframe geometric core counter-rotation
    if (innerMeshRef.current) {
      innerMeshRef.current.rotation.y -= delta * 0.18;
      innerMeshRef.current.rotation.z += delta * 0.14;
    }

    // Orbital ring rotation
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.PI / 3 + Math.sin(time * 0.3) * 0.08;
      ringRef.current.rotation.y += delta * 0.15;
    }

    if (secondaryRingRef.current) {
      secondaryRingRef.current.rotation.x = -Math.PI / 4 + Math.cos(time * 0.25) * 0.08;
      secondaryRingRef.current.rotation.z += delta * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* ==================================================================
          1. PRIMARY FACETED GEOMETRIC CENTERPIECE (Deep Obsidian Titanium)
          ================================================================== */}
      <mesh ref={meshRef} castShadow receiveShadow scale={1.25}>
        <icosahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial
          color="#121214"
          emissive="#0a0a0c"
          emissiveIntensity={0.2}
          roughness={0.16}
          metalness={0.92}
          clearcoat={1.0}
          clearcoatRoughness={0.08}
          reflectivity={0.95}
          flatShading={true}
        />
      </mesh>

      {/* ==================================================================
          2. INNER WIREFRAME CORE (Accent Orange Glint)
          ================================================================== */}
      <mesh ref={innerMeshRef} scale={1.48}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          color="#FF762F"
          wireframe={true}
          transparent={true}
          opacity={0.25}
        />
      </mesh>

      {/* ==================================================================
          3. DELICATE ORBITAL RINGS (Precision Engineering Aesthetics)
          ================================================================== */}
      <mesh ref={ringRef} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.0, 0.008, 16, 100]} />
        <meshStandardMaterial
          color="#FF762F"
          emissive="#FF762F"
          emissiveIntensity={0.6}
          transparent={true}
          opacity={0.35}
          roughness={0.2}
          metalness={0.9}
        />
      </mesh>

      <mesh ref={secondaryRingRef} rotation={[-Math.PI / 4, 0, 0]}>
        <torusGeometry args={[2.3, 0.006, 16, 100]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.2}
          transparent={true}
          opacity={0.15}
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>

      {/* ==================================================================
          4. SUBTLE ORBITAL MICRO-PARTICLES (Ambient Dust)
          ================================================================== */}
      {ORBITAL_PARTICLES.map((p, idx) => (
        <mesh key={idx} position={p.position} scale={p.scale}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial
            color={idx % 3 === 0 ? "#FF762F" : "#ffffff"}
            transparent={true}
            opacity={idx % 3 === 0 ? 0.65 : 0.35}
          />
        </mesh>
      ))}
    </group>
  );
}
