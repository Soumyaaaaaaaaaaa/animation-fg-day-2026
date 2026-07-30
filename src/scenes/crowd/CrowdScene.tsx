"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
  Noise,
} from "@react-three/postprocessing";
import { CrowdWalkers } from "./CrowdWalkers";
import { KinjalFigure } from "./KinjalFigure";
import { CrowdCamera } from "./CrowdCamera";
import { CrowdAtmosphere } from "./CrowdAtmosphere";
import { CrowdUI } from "./CrowdUI";
import { useExperienceStore } from "@/store/experienceStore";
import { audio } from "@/lib/audio";

function Effects() {
  return (
    <EffectComposer multisampling={0}>
      <DepthOfField
        focusDistance={0.02}
        focalLength={0.04}
        bokehScale={3.2}
        height={480}
      />
      <Bloom
        intensity={1.4}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.5}
        mipmapBlur
      />
      <Noise opacity={0.035} />
      <Vignette eskil={false} offset={0.25} darkness={0.75} />
    </EffectComposer>
  );
}

export function CrowdScene() {
  const setScene = useExperienceStore((s) => s.setScene);
  const [uiReady, setUiReady] = useState(false);

  const handleContinue = () => {
    audio.playClick();
    setScene("eye", "zoom");
  };

  return (
    <div className="relative h-full w-full bg-[#030008]">
      <Canvas
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMappingExposure: 1.1,
        }}
        camera={{ position: [0, 4.5, 18], fov: 45, near: 0.1, far: 80 }}
        onCreated={({ gl }) => {
          gl.setClearColor("#030008");
          // Reveal UI after camera has mostly arrived
          window.setTimeout(() => setUiReady(true), 2800);
        }}
      >
        <Suspense fallback={null}>
          <CrowdCamera />
          <CrowdAtmosphere />
          <CrowdWalkers />
          <KinjalFigure />
          <Effects />
        </Suspense>
      </Canvas>

      <CrowdUI visible={uiReady} onContinue={handleContinue} />
    </div>
  );
}
