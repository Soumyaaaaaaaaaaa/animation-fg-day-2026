// ─────────────────────────────────────────────────────────────
//  Scene Store — manages active scene, progress, transitions
// ─────────────────────────────────────────────────────────────

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import type { SceneId, TransitionConfig } from "@/types";

interface SceneState {
  // ── Active scene ─────────────────────────────────────────────
  activeScene: SceneId;
  previousScene: SceneId | null;

  // ── Transition state ─────────────────────────────────────────
  isTransitioning: boolean;
  transitionConfig: TransitionConfig | null;
  transitionProgress: number; // 0 → 1

  // ── Scene progress ────────────────────────────────────────────
  /** Normalized scene timeline progress: 0 → 1 */
  sceneProgress: number;

  // ── Experience state ──────────────────────────────────────────
  isLoaded: boolean;
  isStarted: boolean;
  /** Has the user clicked to begin? */
  hasInteracted: boolean;

  // ── Actions ───────────────────────────────────────────────────
  setActiveScene: (id: SceneId) => void;
  startTransition: (config: TransitionConfig) => void;
  setTransitionProgress: (p: number) => void;
  completeTransition: () => void;
  setSceneProgress: (p: number) => void;
  setLoaded: (v: boolean) => void;
  setStarted: (v: boolean) => void;
  setInteracted: (v: boolean) => void;
}

export const useSceneStore = create<SceneState>()(
  subscribeWithSelector((set) => ({
    activeScene: "crowd",
    previousScene: null,

    isTransitioning: false,
    transitionConfig: null,
    transitionProgress: 0,

    sceneProgress: 0,

    isLoaded: false,
    isStarted: false,
    hasInteracted: false,

    setActiveScene: (id) =>
      set((s) => (s.activeScene === id ? s : { activeScene: id, previousScene: s.activeScene })),

    startTransition: (config) =>
      set((s) => (s.isTransitioning ? s : { isTransitioning: true, transitionConfig: config, transitionProgress: 0 })),

    setTransitionProgress: (p) => set((s) => (Math.abs(s.transitionProgress - p) < 0.01 ? s : { transitionProgress: p })),

    completeTransition: () =>
      set((s) => ({
        isTransitioning: false,
        transitionProgress: 0,
        activeScene: s.transitionConfig?.toScene ?? s.activeScene,
        transitionConfig: null,
      })),

    // Throttled update to prevent 60fps React render depth crashes
    setSceneProgress: (p) =>
      set((s) => {
        if (Math.abs(s.sceneProgress - p) < 0.008 && p < 1 && p > 0) return s;
        return { sceneProgress: p };
      }),

    setLoaded: (v) => set((s) => (s.isLoaded === v ? s : { isLoaded: v })),
    setStarted: (v) => set((s) => (s.isStarted === v ? s : { isStarted: v })),
    setInteracted: (v) => set((s) => (s.hasInteracted === v ? s : { hasInteracted: v })),
  }))
);
