"use client";

// ─────────────────────────────────────────────────────────────
//  Flower Petals — updated to accept bloomProgressRef (ref)
//  instead of bloomProgress (value) to avoid re-renders.
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { petalVertexShader, petalFragmentShader } from "@/components/shaders/flower";

interface FlowerPetalsProps {
  bloomProgressRef: React.MutableRefObject<number>;
}

export function FlowerPetals({ bloomProgressRef }: FlowerPetalsProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materialsRef = useRef<THREE.ShaderMaterial[]>([]);

  const petalGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.3, 0.4, 0.4, 1.2, 0, 2.0);
    shape.bezierCurveTo(-0.4, 1.2, -0.3, 0.4, 0, 0);

    const extrudeSettings = {
      depth: 0.02,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.01,
      bevelThickness: 0.01,
    };

    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.center();
    return geo;
  }, []);

  const layers = useMemo(() => {
    const result = [];
    const layerConfigs = [
      { count: 5, radius: 0.2, scale: 0.6, yOffset: 0.1, layerIdx: 0 },
      { count: 7, radius: 0.35, scale: 0.85, yOffset: 0.05, layerIdx: 1 },
      { count: 9, radius: 0.5, scale: 1.1, yOffset: 0.0, layerIdx: 2 },
    ];

    for (const config of layerConfigs) {
      for (let i = 0; i < config.count; i++) {
        const angle = (i / config.count) * Math.PI * 2 + config.layerIdx * 0.3;
        result.push({ angle, radius: config.radius, scale: config.scale, yOffset: config.yOffset, petalIdx: i, layerIdx: config.layerIdx });
      }
    }
    return result;
  }, []);

  // Read ref directly — no React state involved
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const bloom = bloomProgressRef.current;

    materialsRef.current.forEach((mat) => {
      if (mat) {
        mat.uniforms.uTime.value = t;
        mat.uniforms.uBloomProgress.value = bloom;
      }
    });

    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.05;
    }
  });

  const createPetalMaterial = (petalIdx: number, layerIdx: number) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: petalVertexShader,
      fragmentShader: petalFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uBloomProgress: { value: 0 },
        uWindStrength: { value: 0.3 },
        uPetalIndex: { value: petalIdx },
        uLayerIndex: { value: layerIdx },
        uBaseColor: { value: new THREE.Vector3(0.95, 0.5, 0.65) },
        uTipColor: { value: new THREE.Vector3(1.0, 0.85, 0.92) },
        uVeinColor: { value: new THREE.Vector3(0.85, 0.35, 0.5) },
        uTranslucency: { value: 0.7 },
      },
    });
    materialsRef.current.push(mat);
    return mat;
  };

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial color="#ffcc33" emissive="#ff9900" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>

      {layers.map((petal, i) => (
        <group
          key={i}
          position={[
            Math.cos(petal.angle) * petal.radius,
            petal.yOffset,
            Math.sin(petal.angle) * petal.radius,
          ]}
          rotation={[0, -petal.angle + Math.PI / 2, 0]}
          scale={[petal.scale, petal.scale, petal.scale]}
        >
          <mesh geometry={petalGeometry}>
            <primitive object={createPetalMaterial(petal.petalIdx, petal.layerIdx)} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
