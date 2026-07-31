"use client";

// ─────────────────────────────────────────────────────────────
//  Flower Scene — Scene 5: Slow Emotional Bloom
//
//  FIX: bloomProgress moved from useState → useRef.
//  Calling React state setters inside useFrame triggers
//  re-renders every frame → "Maximum update depth exceeded".
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { FlowerPetals } from "./FlowerPetals";
import { PollenParticles } from "./PollenParticles";
import { useSceneStore } from "@/stores/useSceneStore";
import { FLOWER_TIMING } from "@/lib/constants";

export function FlowerScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);

  // ▶ KEY FIX: ref instead of state — mutated in-place each frame
  const bloomProgressRef = useRef(0);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    setProgress(Math.min(elapsed / FLOWER_TIMING.TOTAL, 1));

    // Mutate ref — no React re-render triggered
    if (elapsed >= FLOWER_TIMING.BLOOM_START) {
      bloomProgressRef.current = Math.min(
        1,
        (elapsed - FLOWER_TIMING.BLOOM_START) /
          (FLOWER_TIMING.BLOOM_END - FLOWER_TIMING.BLOOM_START)
      );
    }

    if (elapsed >= FLOWER_TIMING.DISSOLVE_START && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "dissolve",
        duration: 3.0,
        fromScene: "flower",
        toScene: "earth",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <directionalLight position={[5, 8, 5]} intensity={2.0} color="#fff2cc" />
      <ambientLight intensity={0.4} color="#ffd9e6" />
      <pointLight position={[0, 0, 3]} intensity={1.5} color="#ffaa66" distance={8} />

      {/* Pass the ref — FlowerPetals reads bloomProgressRef.current in its own useFrame */}
      <FlowerPetals bloomProgressRef={bloomProgressRef} />
      <PollenParticles />
    </Suspense>
  );
}
export default FlowerScene;
