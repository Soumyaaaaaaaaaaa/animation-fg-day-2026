"use client";

// ─────────────────────────────────────────────────────────────
//  Crowd Scene — Scene 1: The Crowd
//  The first impression of the entire experience.
// ─────────────────────────────────────────────────────────────

import { Suspense } from "react";
import { CrowdEnvironment } from "./CrowdEnvironment";
import { CrowdInstanced } from "./CrowdInstanced";
import { MainCharacter } from "./MainCharacter";
import { CrowdCamera } from "./CrowdCamera";
import { CROWD_CONFIG, CROWD_TIMING } from "@/lib/constants";
import { useSceneStore } from "@/stores/useSceneStore";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

/**
 * Scene 1: The Crowd
 *
 * An endless cinematic crowd in deep atmospheric fog.
 * One girl glows with an elegant Fresnel rim — golden-white,
 * understated but unmistakable.
 *
 * The camera slowly moves through the crowd toward her.
 * She notices. She turns. She smiles.
 * Then we dissolve into the iris of her eye.
 */
export function CrowdScene() {
  const startTransition = useSceneStore((s) => s.startTransition);
  const transitionTriggered = useRef(false);
  const startTime = useRef<number | null>(null);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }
    const elapsed = state.clock.elapsedTime - startTime.current;
    
    // Trigger transition right at the end of the scene
    if (elapsed > CROWD_TIMING.TOTAL && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "dissolve",
        duration: 1.5,
        fromScene: "crowd",
        toScene: "eye",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      {/* Cinematic camera path */}
      <CrowdCamera />

      {/* Lighting, fog, atmosphere, dust */}
      <CrowdEnvironment />

      {/* GPU-instanced crowd — leaves gap for main character */}
      <CrowdInstanced
        excludeRadius={1.8}
        excludePosition={CROWD_CONFIG.CHARACTER_POSITION}
      />

      {/* The one — main character with Fresnel glow */}
      <MainCharacter />

      {/* Ground plane for subtle shadow/reflection */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow={false}
      >
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial
          color="#050508"
          metalness={0.1}
          roughness={0.95}
        />
      </mesh>
    </Suspense>
  );
}
