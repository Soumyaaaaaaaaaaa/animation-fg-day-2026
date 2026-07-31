"use client";

// ─────────────────────────────────────────────────────────────
//  Earth Scene — Scene 6: Rotating Earth & Camera Pullback
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EarthModel } from "./EarthModel";
import { useSceneStore } from "@/stores/useSceneStore";
import { EARTH_TIMING } from "@/lib/constants";

export function EarthScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);
  const { camera } = useThree();

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
      camera.position.set(0, 0, 5);
      camera.lookAt(0, 0, 0);
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const progress = elapsed / EARTH_TIMING.TOTAL;
    setProgress(progress);

    // Camera pullback during second phase
    if (elapsed >= EARTH_TIMING.PULLBACK_START) {
      const pRatio = Math.min(
        1,
        (elapsed - EARTH_TIMING.PULLBACK_START) /
          (EARTH_TIMING.PULLBACK_END - EARTH_TIMING.PULLBACK_START)
      );
      const zPos = 5 + pRatio * 15; // move z from 5 to 20
      camera.position.lerp(new THREE.Vector3(0, 0, zPos), 0.05);
    }

    // Trigger transition to Solar System
    if (elapsed >= EARTH_TIMING.PULLBACK_END - 1.0 && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "warp",
        duration: 2.0,
        fromScene: "earth",
        toScene: "solar",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <directionalLight position={[10, 3, 8]} intensity={2.5} color="#fffaed" />
      <ambientLight intensity={0.15} color="#112244" />
      <EarthModel />
    </Suspense>
  );
}
export default EarthScene;
