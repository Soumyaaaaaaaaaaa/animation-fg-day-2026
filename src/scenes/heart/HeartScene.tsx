"use client";

// ─────────────────────────────────────────────────────────────
//  Heart Scene — Scene 4: Living Light Heart
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { HeartModel } from "./HeartModel";
import { HeartbeatWaves } from "./HeartbeatWaves";
import { useSceneStore } from "@/stores/useSceneStore";
import { HEART_TIMING } from "@/lib/constants";

export function HeartScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const progress = elapsed / HEART_TIMING.TOTAL;
    setProgress(progress);

    // Trigger transition to Flower scene via roots of light
    if (elapsed >= HEART_TIMING.TRANSITION && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "dissolve",
        duration: 2.5,
        fromScene: "heart",
        toScene: "flower",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 0, 4]} intensity={2.5} color="#ff4466" distance={12} />
      <pointLight position={[0, 2, -3]} intensity={1.0} color="#ff88aa" distance={10} />
      <HeartModel />
      <HeartbeatWaves />
    </Suspense>
  );
}
export default HeartScene;
