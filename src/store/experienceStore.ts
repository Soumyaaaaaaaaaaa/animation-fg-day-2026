"use client";

import { create } from "zustand";
import type { SceneId, TransitionKind } from "@/types/experience";

interface ExperienceState {
  currentScene: SceneId;
  previousScene: SceneId | null;
  isTransitioning: boolean;
  transitionKind: TransitionKind;
  isMuted: boolean;
  isAudioUnlocked: boolean;
  progress: number;
  setScene: (scene: SceneId, kind?: TransitionKind) => void;
  completeTransition: () => void;
  toggleMute: () => void;
  unlockAudio: () => void;
  setProgress: (value: number) => void;
  nextScene: () => void;
}

import { SCENE_ORDER } from "@/types/experience";

export const useExperienceStore = create<ExperienceState>((set, get) => ({
  currentScene: "loading",
  previousScene: null,
  isTransitioning: false,
  transitionKind: "fade",
  isMuted: false,
  isAudioUnlocked: false,
  progress: 0,

  setScene: (scene, kind = "fade") => {
    const { currentScene, isTransitioning } = get();
    if (isTransitioning || scene === currentScene) return;
    set({
      previousScene: currentScene,
      currentScene: scene,
      isTransitioning: true,
      transitionKind: kind,
    });
  },

  completeTransition: () => set({ isTransitioning: false, previousScene: null }),

  toggleMute: () => set((s) => ({ isMuted: !s.isMuted })),

  unlockAudio: () => set({ isAudioUnlocked: true }),

  setProgress: (value) => set({ progress: Math.min(1, Math.max(0, value)) }),

  nextScene: () => {
    const { currentScene, setScene } = get();
    const idx = SCENE_ORDER.indexOf(currentScene);
    const next = SCENE_ORDER[idx + 1];
    if (next) setScene(next, "glitch");
  },
}));
