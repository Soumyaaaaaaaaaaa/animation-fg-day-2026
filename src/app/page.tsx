"use client";

// ─────────────────────────────────────────────────────────────
//  Page — Experience Entry Point
//  Orchestrates canvas + HTML overlay, handles load sequencing
// ─────────────────────────────────────────────────────────────

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { Overlay } from "@/components/ui/Overlay";
import { TransitionOverlay } from "@/components/ui/TransitionOverlay";
import { useSceneStore } from "@/stores/useSceneStore";
import { useAdaptiveQuality } from "@/hooks/useAdaptiveQuality";

// Dynamic import for Experience — avoids SSR issues with WebGL
const Experience = dynamic(
  () => import("@/components/experience/Experience").then((m) => ({ default: m.Experience })),
  {
    ssr: false,
    loading: () => null,
  }
);

export default function Page() {
  const setLoaded = useSceneStore((s) => s.setLoaded);
  const isStarted = useSceneStore((s) => s.isStarted);

  // Initialize adaptive quality detection
  useAdaptiveQuality();

  // Mark as loaded after a short delay to allow canvas to initialize
  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 1200);
    return () => clearTimeout(t);
  }, [setLoaded]);

  return (
    <main
      id="main-experience"
      className="relative w-full h-screen bg-[#070710] overflow-hidden"
    >
      {/* THREE.js canvas — persistent, always mounted */}
      <Experience />

      {/* HTML UI overlay — sits above canvas, pointer-events none by default */}
      {isStarted && <Overlay />}
      
      {/* Handles dissolving between scenes */}
      <TransitionOverlay />

      {/* Cinematic loading / entry screen */}
      <LoadingScreen />
    </main>
  );
}
