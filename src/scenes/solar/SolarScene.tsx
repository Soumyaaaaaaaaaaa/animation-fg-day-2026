"use client";

// ─────────────────────────────────────────────────────────────
//  Solar Scene — Scene 7: Solar System Exploration
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Planets } from "./Planets";
import { useSceneStore } from "@/stores/useSceneStore";
import { SPACE_TIMING } from "@/lib/constants";

export function SolarScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);
  const { camera } = useThree();

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
      camera.position.set(0, 8, 22);
      camera.lookAt(0, 0, 0);
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const progress = elapsed / SPACE_TIMING.SOLAR_TOTAL;
    setProgress(progress);

    // Graceful camera float upwards and further away
    const t = elapsed * 0.1;
    const camX = Math.sin(t) * 5;
    const camY = 8 + t * 2;
    const camZ = 22 + t * 4;

    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.03);
    camera.lookAt(0, 0, 0);

    // Trigger transition to Galaxy
    if (elapsed >= SPACE_TIMING.SOLAR_TOTAL - 1.0 && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "warp",
        duration: 2.5,
        fromScene: "solar",
        toScene: "galaxy",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <pointLight position={[0, 0, 0]} intensity={3.0} color="#ffeedd" distance={50} />
      <ambientLight intensity={0.1} color="#223355" />
      <Planets />
    </Suspense>
  );
}
export default SolarScene;
