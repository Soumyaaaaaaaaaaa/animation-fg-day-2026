"use client";

// ─────────────────────────────────────────────────────────────
//  Eye Scene — Scene 2: The Eye
// ─────────────────────────────────────────────────────────────

import { Suspense, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { EyeEnvironment } from "./EyeEnvironment";
import { EyeRig } from "./EyeRig";
import { EyeCamera } from "./EyeCamera";
import { useSceneStore } from "@/stores/useSceneStore";
import { EYE_TIMING } from "@/lib/constants";

export function EyeScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);
  
  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }
    
    const elapsed = state.clock.elapsedTime - startTime.current;
    setProgress(elapsed / EYE_TIMING.TOTAL);

    // Trigger transition to next scene when pupil is fully dilated
    if (elapsed > EYE_TIMING.PUPIL_DILATE_END && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "dissolve", // We just dissolve into the neural scene
        duration: 2.0,
        fromScene: "eye",
        toScene: "neurons"
      });
    }
  });

  // Typography trigger for "There you are."
  // We can do this by using a small component in Overlay or just modifying the store.
  // For now, we will add the text to Overlay later.

  return (
    <Suspense fallback={null}>
      <EyeCamera />
      <EyeEnvironment />
      <EyeRig />
    </Suspense>
  );
}
