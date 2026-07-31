"use client";

// ─────────────────────────────────────────────────────────────
//  Galaxy Scene — Scene 8: Deep Space Galaxies & Nebulae
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Starfield } from "./Starfield";
import { Nebula } from "./Nebula";
import { useSceneStore } from "@/stores/useSceneStore";
import { SPACE_TIMING } from "@/lib/constants";

export function GalaxyScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);
  const { camera } = useThree();

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
      camera.position.set(0, 0, 15);
      camera.lookAt(0, 0, 0);
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const progress = elapsed / SPACE_TIMING.GALAXY_TOTAL;
    setProgress(progress);

    // Continuous camera pullback through deep space
    const zPos = 15 + elapsed * 2.0;
    camera.position.set(0, 0, zPos);

    // Trigger transition to Universe
    if (elapsed >= SPACE_TIMING.GALAXY_TOTAL - 1.0 && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "fade",
        duration: 2.5,
        fromScene: "galaxy",
        toScene: "universe",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <ambientLight intensity={0.2} color="#445588" />
      <Starfield />
      <Nebula />
    </Suspense>
  );
}
export default GalaxyScene;
