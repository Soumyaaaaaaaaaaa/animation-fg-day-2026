"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export function CrowdCamera() {
  const { camera } = useThree();
  const progress = useRef(0);

  useFrame((state, delta) => {
    progress.current = Math.min(1, progress.current + delta * 0.08);
    const p = progress.current;
    const ease = 1 - Math.pow(1 - p, 3);
    const t = state.clock.elapsedTime;

    // Dolly from far crowd into Kinjal
    const start = new THREE.Vector3(0, 4.5, 18);
    const end = new THREE.Vector3(0.4, 1.6, 4.2);
    camera.position.lerpVectors(start, end, ease);

    // Subtle breathing sway after arrival
    if (p > 0.85) {
      camera.position.x += Math.sin(t * 0.4) * 0.015;
      camera.position.y += Math.cos(t * 0.35) * 0.01;
    }

    camera.lookAt(0, 0.9 + (1 - ease) * 0.4, 0);
  });

  return null;
}
