"use client";

// ─────────────────────────────────────────────────────────────
//  Post-Processing Pipeline
//  Shared across all scenes — adaptive settings per active scene
// ─────────────────────────────────────────────────────────────

import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { usePerformanceStore } from "@/stores/usePerformanceStore";
import { useSceneStore } from "@/stores/useSceneStore";

/**
 * Unified post-processing pipeline.
 * Bloom and vignetting dynamically adapt to the active scene.
 */
export function PostProcessing() {
  const profile = usePerformanceStore((s) => s.profile);
  const activeScene = useSceneStore((s) => s.activeScene);

  if (!profile.postProcessing) return null;

  // Scene-adaptive post processing parameters
  let bloomIntensity = 0.5;
  let bloomThreshold = 0.75;
  let vignetteDarkness = 0.75;

  switch (activeScene) {
    case "neurons":
      bloomIntensity = 0.8;
      bloomThreshold = 0.6;
      vignetteDarkness = 0.85;
      break;
    case "heart":
      bloomIntensity = 0.9;
      bloomThreshold = 0.55;
      vignetteDarkness = 0.7;
      break;
    case "flower":
      bloomIntensity = 0.5;
      bloomThreshold = 0.8;
      vignetteDarkness = 0.5;
      break;
    case "earth":
      bloomIntensity = 0.4;
      bloomThreshold = 0.85;
      vignetteDarkness = 0.6;
      break;
    case "solar":
    case "galaxy":
    case "universe":
      bloomIntensity = 0.7;
      bloomThreshold = 0.65;
      vignetteDarkness = 0.8;
      break;
    case "letter":
      bloomIntensity = 0.2;
      bloomThreshold = 0.9;
      vignetteDarkness = 0.4;
      break;
    default:
      break;
  }

  return (
    <EffectComposer multisampling={profile.tier === "high" ? 4 : 0}>
      {/* Bloom */}
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={0.3}
        mipmapBlur
      />

      {/* Cinematic vignette */}
      <Vignette
        offset={0.3}
        darkness={vignetteDarkness}
      />
    </EffectComposer>
  );
}
