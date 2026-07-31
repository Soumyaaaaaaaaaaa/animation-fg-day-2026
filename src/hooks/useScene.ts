"use client";

// ─────────────────────────────────────────────────────────────
//  useScene — Scene lifecycle hook
//  Provides scene-aware utilities for components
// ─────────────────────────────────────────────────────────────

import { useEffect, useCallback } from "react";
import { useSceneStore } from "@/stores/useSceneStore";
import type { SceneId } from "@/types";

interface UseSceneOptions {
  /** Called when this scene becomes active */
  onEnter?: () => void;
  /** Called when this scene becomes inactive */
  onExit?: () => void;
}

/**
 * Hook for scene-aware components.
 * Provides lifecycle callbacks and scene navigation utilities.
 */
export function useScene(sceneId: SceneId, options: UseSceneOptions = {}) {
  const activeScene    = useSceneStore((s) => s.activeScene);
  const sceneProgress  = useSceneStore((s) => s.sceneProgress);
  const isTransitioning = useSceneStore((s) => s.isTransitioning);

  const isActive = activeScene === sceneId;

  // Trigger lifecycle callbacks on scene change
  useEffect(() => {
    if (isActive) {
      options.onEnter?.();
    } else {
      options.onExit?.();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  const goToScene = useCallback(
    (targetScene: SceneId) => {
      const store = useSceneStore.getState();
      store.startTransition({
        type: "iris",
        duration: 1.5,
        fromScene: sceneId,
        toScene: targetScene,
      });
    },
    [sceneId]
  );

  return {
    isActive,
    sceneProgress,
    isTransitioning,
    goToScene,
  };
}
