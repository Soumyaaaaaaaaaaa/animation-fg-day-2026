"use client";

// ─────────────────────────────────────────────────────────────
//  Eye Rig — Drives animation, blinking, and transformation
//
//  FIX: blinkAmount, transformProgress, pupilDilation moved from
//  useState → useRef. Passing refs to children which read them
//  in their own useFrame. No React state changes per frame.
// ─────────────────────────────────────────────────────────────

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EyeModel } from "./EyeModel";
import { Eyelids } from "./Eyelids";
import { EYE_TIMING } from "@/lib/constants";
import { smoothstep, mapRange } from "@/lib/utils";

export function EyeRig() {
  const groupRef = useRef<THREE.Group>(null);

  // ▶ KEY FIX: refs instead of state — no React re-renders on every frame
  const blinkAmountRef = useRef(0);
  const transformProgressRef = useRef(0);
  const pupilDilationRef = useRef(0);

  const startTime = useRef<number | null>(null);
  const targetRotation = useRef(new THREE.Vector2(0, 0));
  const currentRotation = useRef(new THREE.Vector2(0, 0));
  const nextSaccadeTime = useRef(0);

  useFrame((state) => {
    if (startTime.current === null) {
      startTime.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - startTime.current;

    // 1. Saccades (Micro-movements)
    if (elapsed > nextSaccadeTime.current && transformProgressRef.current < 0.5) {
      targetRotation.current.set(
        (Math.random() - 0.5) * 0.15,
        (Math.random() - 0.5) * 0.15
      );
      nextSaccadeTime.current = elapsed + Math.random() * 0.8 + 0.2;
    }

    // Mouse parallax influence
    targetRotation.current.x += (state.pointer.y * 0.2 - targetRotation.current.x) * 0.1;
    targetRotation.current.y += (state.pointer.x * 0.3 - targetRotation.current.y) * 0.1;

    currentRotation.current.lerp(targetRotation.current, 0.1);

    if (groupRef.current) {
      groupRef.current.rotation.x = currentRotation.current.x;
      groupRef.current.rotation.y = currentRotation.current.y;
    }

    // 2. Blink Logic — write to refs
    let currentBlink = 0;

    if (elapsed > EYE_TIMING.BLINK_1 && elapsed < EYE_TIMING.BLINK_1 + 0.3) {
      const t = (elapsed - EYE_TIMING.BLINK_1) / 0.3;
      currentBlink = t < 0.4 ? t / 0.4 : 1.0 - (t - 0.4) / 0.6;
    }

    if (elapsed > EYE_TIMING.BLINK_2 && elapsed < EYE_TIMING.BLINK_2 + EYE_TIMING.BLINK_2_DURATION) {
      const t = (elapsed - EYE_TIMING.BLINK_2) / EYE_TIMING.BLINK_2_DURATION;
      currentBlink = t < 0.3 ? t / 0.3 : 1.0 - (t - 0.3) / 0.7;
    }

    blinkAmountRef.current = smoothstep(0, 1, currentBlink);

    // 3. Transformation Progress — write to ref
    transformProgressRef.current = smoothstep(
      EYE_TIMING.TRANSFORM_START,
      EYE_TIMING.TRANSFORM_END,
      elapsed
    );

    // 4. Pupil Dilation — write to ref
    if (elapsed > EYE_TIMING.PUPIL_DILATE_START) {
      const dilation = mapRange(
        elapsed,
        EYE_TIMING.PUPIL_DILATE_START,
        EYE_TIMING.PUPIL_DILATE_END,
        0,
        1
      );
      pupilDilationRef.current = Math.pow(clamp(dilation, 0, 1), 3);
    }
  });

  return (
    <group ref={groupRef}>
      <EyeModel
        transformProgressRef={transformProgressRef}
        pupilDilationRef={pupilDilationRef}
      />
      <Eyelids blinkAmountRef={blinkAmountRef} />
    </group>
  );
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}
