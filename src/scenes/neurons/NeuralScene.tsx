"use client";

// ─────────────────────────────────────────────────────────────
//  Neural Scene — Scene 3: Living Neural Universe
//  
//  FIX: syncProgress moved from useState → useRef.
//  React state setters MUST NOT be called inside useFrame —
//  every call enqueues a re-render causing maximum update depth.
//  Children now accept a ref they read each frame instead.
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Neurons } from "./Neurons";
import { NeuralImpulses } from "./NeuralImpulses";
import { NeuralParticles } from "./NeuralParticles";
import { NeuralCamera } from "./NeuralCamera";
import { useSceneStore } from "@/stores/useSceneStore";
import { NEURAL_TIMING } from "@/lib/constants";

export function NeuralScene() {
  // Pull stable action references once — these are functions, never change
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);

  // ▶ KEY FIX: use a ref, not useState, for per-frame computed values.
  // Passing ref.current directly to JSX props won't re-render the scene
  // component — children read it via their own useFrame instead.
  const syncProgressRef = useRef(0);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const progress = Math.min(elapsed / NEURAL_TIMING.TOTAL, 1);
    setProgress(progress);

    // Mutate ref value in-place — no React re-render triggered
    if (elapsed >= NEURAL_TIMING.SYNC_START) {
      syncProgressRef.current = Math.min(
        1,
        (elapsed - NEURAL_TIMING.SYNC_START) /
          (NEURAL_TIMING.SYNC_END - NEURAL_TIMING.SYNC_START)
      );
    }

    if (elapsed >= NEURAL_TIMING.MORPH_START && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "morph",
        duration: 3.0,
        fromScene: "neurons",
        toScene: "heart",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <NeuralCamera />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 5]} intensity={1.5} color="#4499ff" distance={15} />
      {/* Pass the ref — children read syncProgressRef.current in their own useFrame */}
      <Neurons syncProgressRef={syncProgressRef} />
      <NeuralImpulses syncProgressRef={syncProgressRef} />
      <NeuralParticles />
    </Suspense>
  );
}
export default NeuralScene;
