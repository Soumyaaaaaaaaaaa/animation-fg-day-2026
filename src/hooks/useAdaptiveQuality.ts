"use client";

// ─────────────────────────────────────────────────────────────
//  Adaptive Quality Detection Hook
//  Detects device capability and sets initial quality tier
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";
import { usePerformanceStore } from "@/stores/usePerformanceStore";
import type { QualityTier } from "@/types";

/**
 * Detects GPU/device capabilities and sets the appropriate
 * quality tier. Uses a frame-timing benchmark and WebGL
 * renderer info to make the decision.
 */
export function useAdaptiveQuality() {
  const tier = usePerformanceStore((s) => s.tier);
  const profile = usePerformanceStore((s) => s.profile);
  const fps = usePerformanceStore((s) => s.fps);

  const benchmarkRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const { setTier, setAutoDetected, setFps, setFrameTime } =
      usePerformanceStore.getState();

    // ── Static heuristics ────────────────────────────────────
    const detectInitialTier = (): QualityTier => {
      const isMobile =
        /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        );
      if (isMobile) return "low";

      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) return "low";

      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      if (debugInfo) {
        const renderer = gl
          .getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
          .toLowerCase();

        const isHighEnd =
          /nvidia|rtx|gtx|rx [5-9]|rx 6|rx 7|m[12] (pro|max|ultra)|radeon vii/i.test(
            renderer
          );
        const isLowEnd =
          /intel (hd|uhd)|mali|adreno [3-5]/i.test(renderer);

        if (isHighEnd) return "high";
        if (isLowEnd) return "low";
      }

      const nav = navigator as unknown as { deviceMemory?: number };
      if (nav.deviceMemory !== undefined) {
        if (nav.deviceMemory <= 4) return "low";
        if (nav.deviceMemory <= 8) return "medium";
      }

      return "medium";
    };

    // ── Dynamic benchmark ─────────────────────────────────────
    let frameCount = 0;
    let lastTime = performance.now();

    const benchmarkFrame = () => {
      const now = performance.now();
      const delta = now - lastTime;
      lastTime = now;
      frameCount++;

      benchmarkRef.current.push(delta);

      if (frameCount >= 60) {
        const avg =
          benchmarkRef.current.reduce((a, b) => a + b, 0) /
          benchmarkRef.current.length;

        const calculatedFps = Math.round(1000 / avg);
        setFps(calculatedFps);
        setFrameTime(avg);

        const currentTier = usePerformanceStore.getState().tier;
        if (calculatedFps < 25 && currentTier === "high") {
          setTier("medium");
        } else if (calculatedFps < 20 && currentTier === "medium") {
          setTier("low");
        }

        return;
      }

      rafRef.current = requestAnimationFrame(benchmarkFrame);
    };

    const initialTier = detectInitialTier();
    setTier(initialTier);
    setAutoDetected(true);

    rafRef.current = requestAnimationFrame(benchmarkFrame);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return { tier, profile, fps };
}
