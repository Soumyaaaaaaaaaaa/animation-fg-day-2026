"use client";

// ─────────────────────────────────────────────────────────────
//  Nebula — Volumetric nebulae clouds and rotating spiral galaxy
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { nebulaVertexShader, nebulaFragmentShader, galaxyVertexShader, galaxyFragmentShader } from "@/components/shaders/space";

export function Nebula() {
  const galaxyRef = useRef<THREE.Points>(null);
  const nebula1Ref = useRef<THREE.Mesh>(null);
  const nebula2Ref = useRef<THREE.Mesh>(null);

  // Generate spiral galaxy particles
  const galaxyCount = 5000;
  const { positions, angles, radii, brightness, arms } = useMemo(() => {
    const pos = new Float32Array(galaxyCount * 3);
    const ang = new Float32Array(galaxyCount);
    const rad = new Float32Array(galaxyCount);
    const brt = new Float32Array(galaxyCount);
    const arm = new Float32Array(galaxyCount);

    const numArms = 4;

    for (let i = 0; i < galaxyCount; i++) {
      const armIdx = i % numArms;
      const r = Math.pow(Math.random(), 2.0) * 15; // denser near center
      const a = Math.random() * Math.PI * 2;

      ang[i] = a;
      rad[i] = r;
      brt[i] = 0.3 + Math.random() * 0.7;
      arm[i] = armIdx;

      // Dummy positions for bounding sphere calculation
      pos[i * 3]     = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.5 * r;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }

    return {
      positions: pos,
      angles: ang,
      radii: rad,
      brightness: brt,
      arms: arm,
    };
  }, [galaxyCount]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (galaxyRef.current) {
      const mat = galaxyRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = t;
    }

    if (nebula1Ref.current) {
      const mat = nebula1Ref.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = t;
    }

    if (nebula2Ref.current) {
      const mat = nebula2Ref.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = t;
    }
  });

  return (
    <group>
      {/* 1. Spiral Galaxy */}
      <points ref={galaxyRef} position={[0, -2, -10]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={positions}
            count={galaxyCount}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aAngle"
            array={angles}
            count={galaxyCount}
            itemSize={1}
          />
          <bufferAttribute
            attach="attributes-aRadius"
            array={radii}
            count={galaxyCount}
            itemSize={1}
          />
          <bufferAttribute
            attach="attributes-aBrightness"
            array={brightness}
            count={galaxyCount}
            itemSize={1}
          />
          <bufferAttribute
            attach="attributes-aArm"
            array={arms}
            count={galaxyCount}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={galaxyVertexShader}
          fragmentShader={galaxyFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uSize: { value: 3.0 },
            uRotationSpeed: { value: 0.03 },
          }}
        />
      </points>

      {/* 2. Nebula Cloud Layer 1 */}
      <mesh ref={nebula1Ref} position={[-5, 2, -20]} rotation={[0.2, 0.4, 0]}>
        <planeGeometry args={[45, 30]} />
        <shaderMaterial
          vertexShader={nebulaVertexShader}
          fragmentShader={nebulaFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uColor1: { value: new THREE.Vector3(0.8, 0.2, 0.5) },
            uColor2: { value: new THREE.Vector3(0.2, 0.4, 0.9) },
            uDensity: { value: 1.2 },
            uOpacity: { value: 0.35 },
          }}
        />
      </mesh>

      {/* 3. Nebula Cloud Layer 2 */}
      <mesh ref={nebula2Ref} position={[6, -3, -30]} rotation={[-0.3, -0.2, 0.5]}>
        <planeGeometry args={[50, 35]} />
        <shaderMaterial
          vertexShader={nebulaVertexShader}
          fragmentShader={nebulaFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uColor1: { value: new THREE.Vector3(0.3, 0.7, 0.9) },
            uColor2: { value: new THREE.Vector3(0.9, 0.4, 0.7) },
            uDensity: { value: 1.0 },
            uOpacity: { value: 0.3 },
          }}
        />
      </mesh>
    </group>
  );
}
