"use client";

// ─────────────────────────────────────────────────────────────
//  Performance Manager — Live FPS monitoring inside canvas
//  Runs inside the R3F canvas loop via useFrame
// ─────────────────────────────────────────────────────────────

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { usePerformanceStore } from "@/stores/usePerformanceStore";

const SAMPLE_WINDOW = 60; // frames
const DOWNGRADE_THRESHOLD_FPS = 24;
const UPGRADE_THRESHOLD_FPS = 50;
const UPGRADE_HOLD_FRAMES = 300; // 5 seconds at 60fps before upgrading

/**
 * Runs inside the R3F useFrame loop to monitor real render FPS
 * and auto-adjust quality tier if performance degrades.
 * Pure side-effect runner with no React state subscriptions.
 */
export function PerformanceManager() {
  const frameTimes = useRef<number[]>([]);
  const lastTime   = useRef<number>(performance.now());
  const upgradeHoldRef = useRef(0);

  useFrame(() => {
    const now   = performance.now();
    const delta = now - lastTime.current;
    lastTime.current = now;

    frameTimes.current.push(delta);
    if (frameTimes.current.length > SAMPLE_WINDOW) {
      frameTimes.current.shift();
    }

    if (frameTimes.current.length < SAMPLE_WINDOW) return;

    const avgDelta =
      frameTimes.current.reduce((a, b) => a + b, 0) / frameTimes.current.length;
    const fps = Math.round(1000 / avgDelta);

    const store = usePerformanceStore.getState();
    store.setFps(fps);
    store.setFrameTime(avgDelta);

    const currentTier = store.tier;

    if (fps < DOWNGRADE_THRESHOLD_FPS) {
      if (currentTier === "high")        store.setTier("medium");
      else if (currentTier === "medium") store.setTier("low");
      upgradeHoldRef.current = 0;
      frameTimes.current = [];
      return;
    }

    if (fps >= UPGRADE_THRESHOLD_FPS) {
      upgradeHoldRef.current++;
      if (upgradeHoldRef.current >= UPGRADE_HOLD_FRAMES) {
        if (currentTier === "low")         store.setTier("medium");
        else if (currentTier === "medium") store.setTier("high");
        upgradeHoldRef.current = 0;
        frameTimes.current = [];
      }
    } else {
      upgradeHoldRef.current = Math.max(0, upgradeHoldRef.current - 2);
    }
  });

  return null;
}
