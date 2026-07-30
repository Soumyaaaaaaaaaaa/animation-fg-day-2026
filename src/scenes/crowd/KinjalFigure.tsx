"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

interface KinjalFigureProps {
  onReady?: () => void;
  highlighted?: boolean;
}

export function KinjalFigure({ highlighted = true }: KinjalFigureProps) {
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = Math.sin(t * 2.1) * 0.04;
    }
    if (glow.current) {
      const s = 1 + Math.sin(t * 2.1) * 0.08;
      glow.current.scale.setScalar(s);
      const mat = glow.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.25 + Math.sin(t * 2.1) * 0.08;
    }
    if (light.current) {
      light.current.intensity = 2.2 + Math.sin(t * 2.1) * 0.5;
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.15}>
      <group ref={group} position={[0, 0.9, 0]}>
        {/* Soft bloom pedestal glow */}
        <mesh ref={glow} position={[0, -0.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.4, 48]} />
          <meshBasicMaterial
            color="#ff4d8d"
            transparent
            opacity={0.28}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <pointLight
          ref={light}
          color="#ff4d8d"
          intensity={2.4}
          distance={8}
          decay={2}
          position={[0, 1.2, 0.5]}
        />

        {/* Body — pink-lit silhouette */}
        <mesh position={[0, 0.1, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.7, 8, 16]} />
          <meshStandardMaterial
            color={highlighted ? "#3a1528" : "#2a2a32"}
            emissive={highlighted ? "#ff2d6f" : "#000000"}
            emissiveIntensity={highlighted ? 0.55 : 0}
            roughness={0.45}
            metalness={0.1}
          />
        </mesh>

        {/* Head */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <sphereGeometry args={[0.17, 24, 24]} />
          <meshStandardMaterial
            color={highlighted ? "#4a1a30" : "#2a2a32"}
            emissive={highlighted ? "#ff4d8d" : "#000000"}
            emissiveIntensity={highlighted ? 0.4 : 0}
            roughness={0.4}
          />
        </mesh>

        {/* Outer aura shell */}
        <mesh>
          <sphereGeometry args={[1.1, 32, 32]} />
          <meshBasicMaterial
            color="#ff4d8d"
            transparent
            opacity={0.04}
            depthWrite={false}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Halo ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.05, 0]}>
          <torusGeometry args={[0.35, 0.012, 8, 64]} />
          <meshBasicMaterial
            color="#ff8fb8"
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </Float>
  );
}
