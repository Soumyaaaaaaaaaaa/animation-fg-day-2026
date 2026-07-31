"use client";

// ─────────────────────────────────────────────────────────────
//  Neural Particles — Floating ambient synaptic particles
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePerformanceStore } from "@/stores/usePerformanceStore";
import { fogVertexShader, fogFragmentShader } from "@/components/shaders/neural";

export function NeuralParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const fogRef = useRef<THREE.Mesh>(null);
  const profile = usePerformanceStore((s) => s.profile);

  const count = Math.min(profile.maxParticles, 1500);

  const { positions, offsets, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const off = new Float32Array(count);
    const spd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 25;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 25;

      off[i] = Math.random() * Math.PI * 2;
      spd[i] = 0.2 + Math.random() * 0.5;
    }

    return { positions: pos, offsets: off, speeds: spd };
  }, [count]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (pointsRef.current) {
      const mat = pointsRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = t;
    }

    if (fogRef.current) {
      const mat = fogRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = t;
    }
  });

  return (
    <group>
      {/* Synaptic dust particles */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={positions}
            count={count}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aOffset"
            array={offsets}
            count={count}
            itemSize={1}
          />
          <bufferAttribute
            attach="attributes-aSpeed"
            array={speeds}
            count={count}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={particleVert}
          fragmentShader={particleFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uSize: { value: 3.5 },
            uColor: { value: new THREE.Color(0.2, 0.5, 0.9) },
          }}
        />
      </points>

      {/* Volumetric ambient fog plane */}
      <mesh ref={fogRef} position={[0, 0, -5]}>
        <planeGeometry args={[40, 30]} />
        <shaderMaterial
          vertexShader={fogVertexShader}
          fragmentShader={fogFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uFogColor: { value: new THREE.Vector3(0.04, 0.08, 0.18) },
            uDensity: { value: 0.7 },
          }}
        />
      </mesh>
    </group>
  );
}

const particleVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;

  attribute float aOffset;
  attribute float aSpeed;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * aSpeed + aOffset) * 0.4;
    pos.x += cos(uTime * aSpeed * 0.7 + aOffset) * 0.3;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * (150.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    vAlpha = clamp(1.0 + mvPos.z / 30.0, 0.0, 1.0) * 0.6;
  }
`;

const particleFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = (0.5 - d) * 2.0;
    gl_FragColor = vec4(uColor, glow * glow * vAlpha);
  }
`;
