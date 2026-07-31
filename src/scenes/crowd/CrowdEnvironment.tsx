"use client";

// ─────────────────────────────────────────────────────────────
//  Crowd Environment — Lighting, Fog, Atmosphere
// ─────────────────────────────────────────────────────────────

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { FogExp2, DirectionalLight, AmbientLight } from "three";
import { useThree } from "@react-three/fiber";
import { DustParticles } from "./DustParticles";

/**
 * Sets up the cinematic crowd scene environment:
 * - Deep exponential fog for atmospheric depth
 * - Cold ambient light (blue-gray) matching the crowd color grade
 * - Warm key light hinting at something beyond (from behind character)
 * - Cool fill from above
 * - Dust particle system
 */
export function CrowdEnvironment() {
  const { scene } = useThree();
  const ambientRef  = useRef<AmbientLight>(null);
  const keyRef      = useRef<DirectionalLight>(null);
  const backRef     = useRef<DirectionalLight>(null);

  // Apply exponential fog on mount
  useFrame(() => {
    if (!scene.fog) {
      scene.fog = new FogExp2(0x070710, 0.028);
    }
  });

  return (
    <>
      {/* Deep space background */}
      <color attach="background" args={["#070710"]} />

      {/* Cold ambient — sets the blue-gray base tone */}
      <ambientLight
        ref={ambientRef}
        color="#1a2035"
        intensity={0.6}
      />

      {/* Top-down cold fill — separates figures from background */}
      <directionalLight
        position={[0, 20, 5]}
        color="#3040a0"
        intensity={0.4}
      />

      {/* Back-light from behind character's position — warm golden hint */}
      <pointLight
        position={[0, 3, -10]}
        color="#c8a060"
        intensity={1.2}
        distance={30}
        decay={2}
      />

      {/* Side rim lights for depth in crowd */}
      <directionalLight
        position={[-12, 6, 0]}
        color="#203060"
        intensity={0.25}
      />
      <directionalLight
        position={[12, 6, 0]}
        color="#203060"
        intensity={0.25}
      />

      {/* Atmospheric dust particles */}
      <DustParticles count={800} />
    </>
  );
}
