"use client";

// ─────────────────────────────────────────────────────────────
//  Crowd Camera — Cinematic camera path through the crowd
//
//  28-second sequence:
//  0–3s    Wide establishing shot — cold, mysterious, vast
//  3–12s   Slow dolly forward through crowd figures
//  12–18s  Main character visible — camera settles, glow pulls eye
//  18–24s  Push closer — she turns, notices us
//  24–28s  Final push to face, iris begins to fill screen
// ─────────────────────────────────────────────────────────────

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CROWD_TIMING, CROWD_CONFIG } from "@/lib/constants";
import { smoothstep, lerp } from "@/lib/utils";
import { useSceneStore } from "@/stores/useSceneStore";

// Camera keyframes — position and lookAt target
const KEYFRAMES = [
  // 0: Establishing wide shot
  {
    pos: new THREE.Vector3(0, 4.8, 18),
    target: new THREE.Vector3(0, 1.5, 0),
  },
  // 1: Mid-distance, crowd level
  {
    pos: new THREE.Vector3(-0.8, 2.8, 10),
    target: new THREE.Vector3(0, 1.6, 0),
  },
  // 2: Character visible, framing her
  {
    pos: new THREE.Vector3(0.4, 2.0, 3),
    target: new THREE.Vector3(...CROWD_CONFIG.CHARACTER_POSITION).add(new THREE.Vector3(0, 1.5, 0)),
  },
  // 3: Closer — she's noticing us
  {
    pos: new THREE.Vector3(0.1, 1.75, -2.5),
    target: new THREE.Vector3(...CROWD_CONFIG.CHARACTER_POSITION).add(new THREE.Vector3(0, 1.6, 0)),
  },
  // 4: Face fill — iris transition preparation
  {
    pos: new THREE.Vector3(0, 1.65, -6.0),
    target: new THREE.Vector3(...CROWD_CONFIG.CHARACTER_POSITION).add(new THREE.Vector3(0, 1.67, 0)),
  },
] as const;

const TIMING_BREAKPOINTS = [
  0,
  CROWD_TIMING.DOLLY_START,
  CROWD_TIMING.CHARACTER_REVEAL,
  CROWD_TIMING.CHARACTER_TURN,
  CROWD_TIMING.CLOSE_UP_START,
  CROWD_TIMING.IRIS_FILL,
] as const;

export function CrowdCamera() {
  const { camera } = useThree();
  const setProgress = useSceneStore((s) => s.setSceneProgress);
  const startTime = useRef<number | null>(null);
  const currentPos = useRef(new THREE.Vector3(0, 4.8, 18));
  const currentTarget = useRef(new THREE.Vector3(0, 1.5, 0));

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - startTime.current;
    const totalDuration = CROWD_TIMING.TOTAL;
    const progress = Math.min(elapsed / totalDuration, 1);
    setProgress(progress);

    // Determine which segment we're in
    const totalTime = CROWD_TIMING.IRIS_FILL;
    let segmentIdx = 0;
    for (let i = 1; i < TIMING_BREAKPOINTS.length - 1; i++) {
      if (elapsed >= TIMING_BREAKPOINTS[i]) segmentIdx = i;
    }

    const tStart = TIMING_BREAKPOINTS[segmentIdx];
    const tEnd   = TIMING_BREAKPOINTS[segmentIdx + 1] ?? totalTime;
    const segT   = (elapsed - tStart) / (tEnd - tStart);
    const eased  = smoothstep(0, 1, Math.min(segT, 1));

    const kfA = KEYFRAMES[Math.min(segmentIdx,     KEYFRAMES.length - 1)];
    const kfB = KEYFRAMES[Math.min(segmentIdx + 1, KEYFRAMES.length - 1)];

    // Interpolate position and target
    const targetPos    = kfA.pos.clone().lerp(kfB.pos, eased);
    const targetLookAt = kfA.target.clone().lerp(kfB.target, eased);

    // Micro camera drift — organic, non-robotic feel
    const drift = new THREE.Vector3(
      Math.sin(elapsed * 0.18) * 0.06,
      Math.cos(elapsed * 0.13) * 0.03,
      0
    );
    targetPos.add(drift);

    // Smooth damping (lerp toward target)
    const lerpFactor = 1 - Math.pow(0.03, state.clock.getDelta() + 0.016);
    currentPos.current.lerp(targetPos, 0.025);
    currentTarget.current.lerp(targetLookAt, 0.025);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);

    // FOV narrows as we approach the character for cinematic compression
    const targetFov = lerp(45, 28, smoothstep(CROWD_TIMING.CLOSE_UP_START, CROWD_TIMING.IRIS_FILL, elapsed));
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = lerp(camera.fov, targetFov, 0.02);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
