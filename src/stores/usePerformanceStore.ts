// ─────────────────────────────────────────────────────────────
//  Performance Store — adaptive quality tier management
// ─────────────────────────────────────────────────────────────

import { create } from "zustand";
import type { QualityTier, PerformanceProfile } from "@/types";
import { PERFORMANCE_PROFILES } from "@/lib/constants";

interface PerformanceState {
  tier: QualityTier;
  profile: PerformanceProfile;
  fps: number;
  frameTime: number;
  /** Whether the system has auto-detected quality */
  isAutoDetected: boolean;

  setTier: (tier: QualityTier) => void;
  setFps: (fps: number) => void;
  setFrameTime: (ms: number) => void;
  setAutoDetected: (v: boolean) => void;
}

export const usePerformanceStore = create<PerformanceState>()((set) => ({
  tier: "high",
  profile: PERFORMANCE_PROFILES.high,
  fps: 60,
  frameTime: 16.67,
  isAutoDetected: false,

  setTier: (tier) =>
    set((s) => (s.tier === tier ? s : { tier, profile: PERFORMANCE_PROFILES[tier] })),

  setFps: (fps) =>
    set((s) => (s.fps === fps ? s : { fps })),

  setFrameTime: (ms) =>
    set((s) => (Math.abs(s.frameTime - ms) < 1.0 ? s : { frameTime: ms })),

  setAutoDetected: (v) =>
    set((s) => (s.isAutoDetected === v ? s : { isAutoDetected: v })),
}));
