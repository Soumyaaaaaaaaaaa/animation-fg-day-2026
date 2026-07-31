"use client";

// ─────────────────────────────────────────────────────────────
//  Eye Camera — Seamless continuation from Crowd scene
// ─────────────────────────────────────────────────────────────

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EYE_TIMING } from "@/lib/constants";
import { smoothstep } from "@/lib/utils";

export function EyeCamera() {
  const { camera } = useThree();
  const startTime = useRef<number | null>(null);

  // We start exactly where the Crowd scene left off.
  // Crowd camera end pos: [0, 1.8, -6] but wait, in Eye scene the Eye is at origin [0,0,0].
  // So we place the camera right in front of the eye.
  const startZ = 2.5; 
  const endZ = 0.5; // Very close before pupil dilation takes over

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
      // Setup initial camera state
      camera.position.set(0, 0, startZ);
      camera.lookAt(0, 0, 0);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = 28; // Match the end FOV of the Crowd scene
        camera.updateProjectionMatrix();
      }
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    
    // Slow, weightless dolly forward
    const progress = smoothstep(0, EYE_TIMING.TOTAL, elapsed);
    const targetZ = THREE.MathUtils.lerp(startZ, endZ, progress);
    
    // Tiny drifting motion
    const driftX = Math.sin(elapsed * 0.2) * 0.02;
    const driftY = Math.cos(elapsed * 0.15) * 0.02;

    camera.position.set(driftX, driftY, targetZ);
  });

  return null;
}
