"use client";

// ─────────────────────────────────────────────────────────────
//  Neural Camera — Slow drifting cinematic camera through
//  the neural space with procedural noise-driven movement
// ─────────────────────────────────────────────────────────────

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Cinematic camera that drifts slowly through the neural space.
 * Uses procedural sine-based noise for organic floating motion.
 */
export function NeuralCamera() {
  const { camera } = useThree();
  const startTime = useRef<number | null>(null);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
      camera.position.set(0, 0, 8);
      camera.far = 100;
      camera.updateProjectionMatrix();
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const t = elapsed;

    // Slow forward drift
    const z = 8 - t * 0.15;
    // Gentle organic sway
    const x = Math.sin(t * 0.15) * 1.5 + Math.cos(t * 0.08) * 0.5;
    const y = Math.cos(t * 0.12) * 0.8 + Math.sin(t * 0.07) * 0.3;

    camera.position.lerp(new THREE.Vector3(x, y, z), 0.02);

    // Look slightly ahead with organic drift
    const lookX = Math.sin(t * 0.1) * 0.5;
    const lookY = Math.cos(t * 0.08) * 0.3;
    const lookZ = z - 5;

    const lookTarget = new THREE.Vector3(lookX, lookY, lookZ);
    const currentLook = new THREE.Vector3();
    camera.getWorldDirection(currentLook);
    currentLook.multiplyScalar(5).add(camera.position);
    currentLook.lerp(lookTarget, 0.015);

    camera.lookAt(currentLook);
  });

  return null;
}
