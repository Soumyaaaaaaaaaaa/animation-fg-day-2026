"use client";

// ─────────────────────────────────────────────────────────────
//  Placeholder Scene — Empty scene for future scene slots
// ─────────────────────────────────────────────────────────────

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneId } from "@/types";

interface PlaceholderSceneProps {
  sceneId: SceneId;
}

/**
 * Minimal placeholder for scenes not yet implemented.
 * Renders an invisible ambient light so the canvas is not empty.
 */
export function PlaceholderScene({ sceneId: _sceneId }: PlaceholderSceneProps) {
  const { scene } = useThree();

  useEffect(() => {
    scene.background = new THREE.Color("#070710");
    return () => {
      scene.background = null;
    };
  }, [scene]);

  return <ambientLight intensity={0.1} />;
}

