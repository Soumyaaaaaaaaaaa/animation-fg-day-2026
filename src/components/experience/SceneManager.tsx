"use client";

// ─────────────────────────────────────────────────────────────
//  Scene Manager — Routes to active scene content
//  All 12 scenes are lazy-loaded and swap via transition system
// ─────────────────────────────────────────────────────────────

import { Suspense, lazy } from "react";
import type { SceneId } from "@/types";

// Lazy-load each scene to keep initial bundle small
const CrowdScene = lazy(() =>
  import("@/scenes/crowd/CrowdScene").then((m) => ({ default: m.CrowdScene }))
);

const EyeScene = lazy(() =>
  import("@/scenes/eye/EyeScene").then((m) => ({ default: m.EyeScene }))
);

const NeuralScene = lazy(() =>
  import("@/scenes/neurons/NeuralScene").then((m) => ({ default: m.NeuralScene }))
);

const HeartScene = lazy(() =>
  import("@/scenes/heart/HeartScene").then((m) => ({ default: m.HeartScene }))
);

const FlowerScene = lazy(() =>
  import("@/scenes/flower/FlowerScene").then((m) => ({ default: m.FlowerScene }))
);

const EarthScene = lazy(() =>
  import("@/scenes/earth/EarthScene").then((m) => ({ default: m.EarthScene }))
);

const SolarScene = lazy(() =>
  import("@/scenes/solar/SolarScene").then((m) => ({ default: m.SolarScene }))
);

const GalaxyScene = lazy(() =>
  import("@/scenes/galaxy/GalaxyScene").then((m) => ({ default: m.GalaxyScene }))
);

const UniverseScene = lazy(() =>
  import("@/scenes/universe/UniverseScene").then((m) => ({ default: m.UniverseScene }))
);

const MemoriesScene = lazy(() =>
  import("@/scenes/memories/MemoriesScene").then((m) => ({ default: m.MemoriesScene }))
);

const TimelineScene = lazy(() =>
  import("@/scenes/timeline/TimelineScene").then((m) => ({ default: m.TimelineScene }))
);

const LetterScene = lazy(() =>
  import("@/scenes/letter/LetterScene").then((m) => ({ default: m.LetterScene }))
);

interface SceneManagerProps {
  activeScene: SceneId;
}

/**
 * Routes to the correct scene component based on activeScene.
 * Scenes are wrapped in Suspense so they can be lazy-loaded
 * without blocking the canvas.
 */
export function SceneManager({ activeScene }: SceneManagerProps) {
  switch (activeScene) {
    case "crowd":
      return (
        <Suspense fallback={null}>
          <CrowdScene />
        </Suspense>
      );

    case "eye":
      return (
        <Suspense fallback={null}>
          <EyeScene />
        </Suspense>
      );

    case "neurons":
      return (
        <Suspense fallback={null}>
          <NeuralScene />
        </Suspense>
      );

    case "heart":
      return (
        <Suspense fallback={null}>
          <HeartScene />
        </Suspense>
      );

    case "flower":
      return (
        <Suspense fallback={null}>
          <FlowerScene />
        </Suspense>
      );

    case "earth":
      return (
        <Suspense fallback={null}>
          <EarthScene />
        </Suspense>
      );

    case "solar":
      return (
        <Suspense fallback={null}>
          <SolarScene />
        </Suspense>
      );

    case "galaxy":
      return (
        <Suspense fallback={null}>
          <GalaxyScene />
        </Suspense>
      );

    case "universe":
      return (
        <Suspense fallback={null}>
          <UniverseScene />
        </Suspense>
      );

    case "memories":
      return (
        <Suspense fallback={null}>
          <MemoriesScene />
        </Suspense>
      );

    case "timeline":
      return (
        <Suspense fallback={null}>
          <TimelineScene />
        </Suspense>
      );

    case "letter":
      return (
        <Suspense fallback={null}>
          <LetterScene />
        </Suspense>
      );

    default:
      return null;
  }
}
