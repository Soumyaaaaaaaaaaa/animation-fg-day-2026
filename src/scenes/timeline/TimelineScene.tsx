"use client";

// ─────────────────────────────────────────────────────────────
//  Timeline Scene — Scene 11: Interactive Milestones Timeline
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { TIMELINE_MILESTONES } from "@/lib/constants";
import { useSceneStore } from "@/stores/useSceneStore";
import { TIMELINE_TIMING } from "@/lib/constants";

export function TimelineScene() {
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTransition = useSceneStore((s) => s.startTransition);
  const { camera } = useThree();

  const startTime = useRef<number | null>(null);
  const transitionTriggered = useRef(false);
  const timelineGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
      camera.position.set(0, 0, 8);
      camera.lookAt(0, 0, 0);
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const progress = elapsed / TIMELINE_TIMING.TOTAL;
    setProgress(progress);

    // Smooth horizontal camera / timeline scroll pan
    if (timelineGroupRef.current) {
      const scrollX = -elapsed * 0.8;
      timelineGroupRef.current.position.x = scrollX;
    }

    // Trigger transition to final Love Letter scene
    if (elapsed >= TIMELINE_TIMING.FADE_START && !transitionTriggered.current) {
      transitionTriggered.current = true;
      startTransition({
        type: "dissolve",
        duration: 2.5,
        fromScene: "timeline",
        toScene: "letter",
      });
    }
  });

  return (
    <Suspense fallback={null}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[0, 5, 5]} intensity={1.2} />

      <group ref={timelineGroupRef}>
        {/* Central Connecting Ribbon Line */}
        <mesh position={[TIMELINE_MILESTONES.length * 2, 0, -0.1]}>
          <planeGeometry args={[TIMELINE_MILESTONES.length * 5, 0.05]} />
          <meshBasicMaterial color="#c8a96e" transparent opacity={0.6} />
        </mesh>

        {/* Timeline Milestone Nodes */}
        {TIMELINE_MILESTONES.map((m, i) => {
          const x = i * 4;
          const isAbove = i % 2 === 0;
          const yNode = isAbove ? 1.2 : -1.2;

          return (
            <group key={m.id} position={[x, 0, 0]}>
              {/* Glowing Node Dot */}
              <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[0.2, 32, 32]} />
                <meshStandardMaterial
                  color="#f5d48a"
                  emissive="#c8a96e"
                  emissiveIntensity={1.0}
                />
              </mesh>

              {/* Branch Line */}
              <mesh position={[0, yNode / 2, 0]}>
                <planeGeometry args={[0.03, Math.abs(yNode)]} />
                <meshBasicMaterial color="#c8a96e" transparent opacity={0.4} />
              </mesh>

              {/* Milestone Card Base */}
              <mesh position={[0, yNode + (isAbove ? 0.6 : -0.6), 0]}>
                <planeGeometry args={[2.8, 1.4]} />
                <meshStandardMaterial color="#161824" roughness={0.4} />
              </mesh>
            </group>
          );
        })}
      </group>
    </Suspense>
  );
}
export default TimelineScene;
