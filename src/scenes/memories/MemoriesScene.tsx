"use client";

// ─────────────────────────────────────────────────────────────
//  Memories Scene — Scene 10: Emotional Floating Memory Space
//
//  FIX: alignProgress moved from useState → useRef.
//  MemoryCard reads the ref via its own useFrame, no re-renders.
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { MemoryCard } from "./MemoryCard";
import { MEMORY_ITEMS } from "@/lib/constants";
import { useSceneStore } from "@/stores/useSceneStore";
import { MEMORIES_TIMING } from "@/lib/constants";

export function MemoriesScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);

  // ▶ KEY FIX: ref instead of state — no React re-render on every frame
  const alignProgressRef = useRef(0);

  const cardLayouts = useMemo(() => {
    return MEMORY_ITEMS.map((item, i) => {
      const floatX = (Math.random() - 0.5) * 12;
      const floatY = (Math.random() - 0.5) * 8;
      const floatZ = -2 - Math.random() * 6;

      const targetX = (i - MEMORY_ITEMS.length / 2) * 3.2;
      const targetY = Math.sin((i / MEMORY_ITEMS.length) * Math.PI) * 0.8;
      const targetZ = -4;

      return {
        item,
        initialPosition: [floatX, floatY, floatZ] as [number, number, number],
        targetPosition: [targetX, targetY, targetZ] as [number, number, number],
      };
    });
  }, []);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    setProgress(Math.min(elapsed / MEMORIES_TIMING.TOTAL, 1));

    // Mutate ref in-place — zero re-renders
    if (elapsed >= MEMORIES_TIMING.ALIGN_START) {
      alignProgressRef.current = Math.min(
        1,
        (elapsed - MEMORIES_TIMING.ALIGN_START) /
          (MEMORIES_TIMING.ALIGN_END - MEMORIES_TIMING.ALIGN_START)
      );
    }

    if (elapsed >= MEMORIES_TIMING.TOTAL - 1.0 && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "dissolve",
        duration: 2.0,
        fromScene: "memories",
        toScene: "timeline",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />
      <pointLight position={[0, 0, 4]} intensity={1.5} color="#ffd9aa" distance={10} />

      <group position={[0, 0, 0]}>
        {cardLayouts.map((layout) => (
          <MemoryCard
            key={layout.item.id}
            item={layout.item}
            initialPosition={layout.initialPosition}
            targetPosition={layout.targetPosition}
            alignProgressRef={alignProgressRef}
          />
        ))}
      </group>
    </Suspense>
  );
}
export default MemoriesScene;
