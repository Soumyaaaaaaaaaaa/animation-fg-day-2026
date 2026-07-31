"use client";

// ─────────────────────────────────────────────────────────────
//  Post-Processing Pipeline
//  Shared across all scenes — adaptive settings per active scene
// ─────────────────────────────────────────────────────────────

import { EffectComposer, Bloom, Vignette, ChromaticAberration, DepthOfField } from "@react-three/postprocessing";
import { BlendFunction, KernelSize } from "postprocessing";
import { Vector2 } from "three";
import { usePerformanceStore } from "@/stores/usePerformanceStore";
import { useSceneStore } from "@/stores/useSceneStore";

/**
 * Unified post-processing pipeline.
 * Bloom, DoF, and vignetting dynamically adapt to the active scene.
 */
export function PostProcessing() {
  const profile = usePerformanceStore((s) => s.profile);
  const activeScene = useSceneStore((s) => s.activeScene);
  const sceneProgress = useSceneStore((s) => s.sceneProgress);

  if (!profile.postProcessing) return null;

  // Scene-adaptive post processing parameters
  let bloomIntensity = 0.8;
  let bloomThreshold = 0.6;
  let vignetteDarkness = 0.75;
  let enableDoF = profile.tier !== "low";

  switch (activeScene) {
    case "neurons":
      bloomIntensity = 1.6;
      bloomThreshold = 0.3;
      vignetteDarkness = 0.85;
      break;
    case "heart":
      bloomIntensity = 1.8;
      bloomThreshold = 0.25;
      vignetteDarkness = 0.7;
      break;
    case "flower":
      bloomIntensity = 1.0;
      bloomThreshold = 0.5;
      vignetteDarkness = 0.5;
      break;
    case "earth":
      bloomIntensity = 0.7;
      bloomThreshold = 0.7;
      vignetteDarkness = 0.6;
      break;
    case "solar":
    case "galaxy":
    case "universe":
      bloomIntensity = 1.2;
      bloomThreshold = 0.4;
      vignetteDarkness = 0.8;
      break;
    case "letter":
      bloomIntensity = 0.3;
      bloomThreshold = 0.8;
      vignetteDarkness = 0.4;
      enableDoF = false;
      break;
    default:
      break;
  }

  const dofFocusDistance = 0.0045;
  const dofFocalLength   = 0.035 + sceneProgress * 0.02;
  const dofBokehScale    = 2.0 + sceneProgress * 4.0;

  return (
    <EffectComposer multisampling={profile.tier === "high" ? 4 : 0}>
      {/* Bloom */}
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={0.4}
        kernelSize={KernelSize.MEDIUM}
        mipmapBlur
        blendFunction={BlendFunction.ADD}
      />

      {/* Depth of field */}
      {enableDoF && (
        <DepthOfField
          focusDistance={dofFocusDistance}
          focalLength={dofFocalLength}
          bokehScale={dofBokehScale}
          height={480}
        />
      )}

      {/* Subtle chromatic aberration */}
      {profile.tier === "high" && activeScene !== "letter" && (
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={new Vector2(0.0005, 0.0005)}
          radialModulation={false}
          modulationOffset={0}
        />
      )}

      {/* Cinematic vignette */}
      <Vignette
        offset={0.3}
        darkness={vignetteDarkness}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
}
