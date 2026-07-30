"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const DUST = 360;

export function CrowdAtmosphere() {
  const points = useRef<THREE.Points>(null);
  const spotRef = useRef<THREE.SpotLight>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(DUST * 3);
    for (let i = 0; i < DUST; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 40;
      arr[i * 3 + 1] = Math.random() * 8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    return arr;
  }, []);

  const speeds = useMemo(() => {
    const arr = new Float32Array(DUST);
    for (let i = 0; i < DUST; i++) arr[i] = 0.1 + Math.random() * 0.35;
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (spotRef.current) {
      spotRef.current.target.position.set(0, 0.5, 0);
      spotRef.current.target.updateMatrixWorld();
    }
    if (!points.current) return;
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < DUST; i++) {
      arr[i * 3 + 1] += speeds[i] * delta;
      if (arr[i * 3 + 1] > 8) arr[i * 3 + 1] = 0;
    }
    attr.needsUpdate = true;
  });

  return (
    <>
      <fog attach="fog" args={["#05030a", 7, 30]} />
      <ambientLight intensity={0.14} color="#1a1025" />
      <directionalLight
        position={[4, 10, 6]}
        intensity={0.32}
        color="#6a5a80"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <spotLight
        ref={spotRef}
        position={[0, 8, 2]}
        angle={0.32}
        penumbra={0.75}
        intensity={3.8}
        color="#ff4d8d"
        castShadow
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#08060e" roughness={0.95} metalness={0} />
      </mesh>

      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={DUST}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          color="#ff8fb8"
          transparent
          opacity={0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </>
  );
}
