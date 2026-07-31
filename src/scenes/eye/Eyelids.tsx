"use client";

// ─────────────────────────────────────────────────────────────
//  Eyelids — Procedural lids with blink logic
// ─────────────────────────────────────────────────────────────

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface EyelidsProps {
  blinkAmountRef: React.MutableRefObject<number>;
}

export function Eyelids({ blinkAmountRef }: EyelidsProps) {
  const topLidRef = useRef<THREE.Mesh>(null);
  const bottomLidRef = useRef<THREE.Mesh>(null);

  const { topGeo, bottomGeo, skinMaterial } = useMemo(() => {
    // Eyelids as sections of a larger sphere wrapping the eye
    const tGeo = new THREE.SphereGeometry(1.04, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.4);
    const bGeo = new THREE.SphereGeometry(1.04, 64, 32, 0, Math.PI * 2, Math.PI - Math.PI * 0.4, Math.PI * 0.4);
    
    // Skin shader (simple PBR for now)
    const mat = new THREE.MeshStandardMaterial({
      color: "#2a1c18", // Dark skin tone surrounding the eye
      roughness: 0.7,
      metalness: 0.1,
      side: THREE.DoubleSide
    });

    return { topGeo: tGeo, bottomGeo: bGeo, skinMaterial: mat };
  }, []);

  useFrame(() => {
    if (topLidRef.current && bottomLidRef.current) {
      const blink = blinkAmountRef.current;
      const openAngleTop = -Math.PI * 0.35;
      const closedAngleTop = 0;
      const openAngleBottom = Math.PI * 0.35;
      const closedAngleBottom = 0;

      topLidRef.current.rotation.x = THREE.MathUtils.lerp(openAngleTop, closedAngleTop, blink);
      bottomLidRef.current.rotation.x = THREE.MathUtils.lerp(openAngleBottom, closedAngleBottom, blink);
    }
  });

  return (
    <group rotation={[-Math.PI/2, 0, 0]}>
      <mesh ref={topLidRef} geometry={topGeo} material={skinMaterial} />
      <mesh ref={bottomLidRef} geometry={bottomGeo} material={skinMaterial} />
    </group>
  );
}
