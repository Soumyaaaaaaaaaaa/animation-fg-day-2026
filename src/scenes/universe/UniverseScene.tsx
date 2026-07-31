"use client";

// ─────────────────────────────────────────────────────────────
//  Universe Scene — Scene 9: Observable Universe & Cosmic Web
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSceneStore } from "@/stores/useSceneStore";
import { SPACE_TIMING } from "@/lib/constants";
import { usePerformanceStore } from "@/stores/usePerformanceStore";

export function UniverseScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);
  const { camera } = useThree();
  const profile = usePerformanceStore((s) => s.profile);

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);
  const pointsRef = useRef<THREE.Points>(null);

  // Generate cosmic web / galaxy clusters distribution
  const clusterCount = Math.min(profile.maxParticles * 1.5, 6000);
  const { positions, colors, sizes } = useMemo(() => {
    const pos = new Float32Array(clusterCount * 3);
    const col = new Float32Array(clusterCount * 3);
    const sz = new Float32Array(clusterCount);

    const clusterColors = [
      new THREE.Color("#ffdd88"),
      new THREE.Color("#88ccff"),
      new THREE.Color("#ff88bb"),
      new THREE.Color("#ffffff"),
    ];

    for (let i = 0; i < clusterCount; i++) {
      // Cosmic web filaments formula
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 10 + Math.pow(Math.random(), 0.5) * 80;

      // Filament grouping factor
      const filament = Math.sin(theta * 5) * Math.cos(phi * 5) * 5;

      pos[i * 3]     = (r + filament) * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = (r + filament) * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = (r + filament) * Math.cos(phi);

      const c = clusterColors[Math.floor(Math.random() * clusterColors.length)];
      col[i * 3]     = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;

      sz[i] = 1.0 + Math.random() * 3.0;
    }

    return { positions: pos, colors: col, sizes: sz };
  }, [clusterCount]);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
      camera.position.set(0, 0, 10);
      camera.lookAt(0, 0, 0);
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const progress = elapsed / SPACE_TIMING.UNIVERSE_TOTAL;
    setProgress(progress);

    // Infinite cosmic zoom-out
    const zPos = 10 + elapsed * 4.0;
    camera.position.set(0, 0, zPos);

    if (pointsRef.current) {
      pointsRef.current.rotation.y = elapsed * 0.02;
    }

    // Trigger transition to Memories scene
    if (elapsed >= SPACE_TIMING.UNIVERSE_FADE && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "dissolve",
        duration: 3.0,
        fromScene: "universe",
        toScene: "memories",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <ambientLight intensity={0.1} />

      {/* Cosmic Web Galaxy Clusters */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={positions}
            count={clusterCount}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            array={colors}
            count={clusterCount}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={1.5}
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </Suspense>
  );
}
export default UniverseScene;
