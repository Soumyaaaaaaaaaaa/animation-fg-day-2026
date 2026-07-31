"use client";

// ─────────────────────────────────────────────────────────────
//  Experience — Root Three.js Canvas orchestrator
//  One persistent canvas for the entire experience
// ─────────────────────────────────────────────────────────────

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, AdaptiveEvents, Preload } from "@react-three/drei";
import { SceneManager } from "./SceneManager";
import { PostProcessing } from "./PostProcessing";
import { PerformanceManager } from "./PerformanceManager";
import { usePerformanceStore } from "@/stores/usePerformanceStore";
import { useSceneStore } from "@/stores/useSceneStore";

/**
 * The single persistent Three.js canvas that powers the entire
 * Girlfriend's Day cinematic experience.
 */
export function Experience() {
  const dpr = usePerformanceStore((s) => s.profile.dpr);
  const activeScene = useSceneStore((s) => s.activeScene);

  return (
    <Canvas
      id="experience-canvas"
      className="fixed inset-0 w-full h-full"
      dpr={[1, dpr]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
      }}
      camera={{
        position: [0, 4.5, 18],
        fov: 45,
        near: 0.1,
        far: 200,
      }}
      shadows={false}
      frameloop="always"
      performance={{ min: 0.5 }}
    >
      {/* Adaptive performance management */}
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />

      {/* Scene-specific content */}
      <Suspense fallback={null}>
        <SceneManager activeScene={activeScene} />
      </Suspense>

      {/* Post-processing pipeline (shared across scenes) */}
      <PostProcessing />

      {/* Preload any registered assets */}
      <Preload all />

      {/* Performance monitoring */}
      <PerformanceManager />
    </Canvas>
  );
}
