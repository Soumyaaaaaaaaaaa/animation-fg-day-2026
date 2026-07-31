"use client";

// ─────────────────────────────────────────────────────────────
//  Memory Card — Individual floating memory plane
//  FIX: accepts alignProgressRef (ref) instead of value.
//  Reads ref.current directly in useFrame — no re-renders.
// ─────────────────────────────────────────────────────────────

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MemoryItem } from "@/lib/constants";

interface MemoryCardProps {
  item: MemoryItem;
  initialPosition: [number, number, number];
  alignProgressRef: React.MutableRefObject<number>;
  targetPosition: [number, number, number];
}

export function MemoryCard({
  item,
  initialPosition,
  alignProgressRef,
  targetPosition,
}: MemoryCardProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    const align = alignProgressRef.current;

    const floatY = Math.sin(t * 1.2 + initialPosition[0]) * 0.15 * (1 - align);
    const floatX = Math.cos(t * 0.8 + initialPosition[1]) * 0.1 * (1 - align);

    const currentX = THREE.MathUtils.lerp(initialPosition[0] + floatX, targetPosition[0], align);
    const currentY = THREE.MathUtils.lerp(initialPosition[1] + floatY, targetPosition[1], align);
    const currentZ = THREE.MathUtils.lerp(initialPosition[2], targetPosition[2], align);

    meshRef.current.position.set(currentX, currentY, currentZ);

    const targetScale = hovered ? 1.15 : 1.0;
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

    if (!hovered) {
      meshRef.current.rotation.y = Math.sin(t * 0.5 + initialPosition[0]) * 0.1 * (1 - align);
      meshRef.current.rotation.x = Math.cos(t * 0.4 + initialPosition[1]) * 0.05 * (1 - align);
    }
  });

  return (
    <mesh
      ref={meshRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <planeGeometry args={[2.2, 2.8]} />
      <meshStandardMaterial
        color={item.type === "note" ? "#fff9e6" : "#ffffff"}
        roughness={0.3}
        metalness={0.1}
      />
    </mesh>
  );
}
