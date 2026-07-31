"use client";

// ─────────────────────────────────────────────────────────────
//  Pollen Particles — Warm floating pollen in soft sunlight
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePerformanceStore } from "@/stores/usePerformanceStore";

export function PollenParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const profile = usePerformanceStore((s) => s.profile);

  const count = Math.min(profile.maxParticles, 1000);

  const { positions, offsets, speeds, scales } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const off = new Float32Array(count);
    const spd = new Float32Array(count);
    const scl = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.3) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12;

      off[i] = Math.random() * Math.PI * 2;
      spd[i] = 0.3 + Math.random() * 0.7;
      scl[i] = 0.5 + Math.random() * 1.5;
    }

    return { positions: pos, offsets: off, speeds: spd, scales: scl };
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const mat = pointsRef.current.material as THREE.ShaderMaterial;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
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
        <bufferAttribute
          attach="attributes-aScale"
          array={scales}
          count={count}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={pollenVert}
        fragmentShader={pollenFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uTime: { value: 0 },
          uSize: { value: 4.5 },
          uColor: { value: new THREE.Color(1.0, 0.88, 0.5) },
        }}
      />
    </points>
  );
}

const pollenVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;

  attribute float aOffset;
  attribute float aSpeed;
  attribute float aScale;

  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * aSpeed * 0.3 + aOffset) * 0.5;
    pos.x += cos(uTime * aSpeed * 0.2 + aOffset * 1.5) * 0.3;
    pos.z += sin(uTime * aSpeed * 0.15 + aOffset * 0.7) * 0.2;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * aScale * (160.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    vAlpha = clamp(1.0 + mvPos.z / 20.0, 0.0, 1.0) * 0.7;
  }
`;

const pollenFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = (0.5 - d) * 2.0;
    glow = pow(glow, 1.5);
    gl_FragColor = vec4(uColor, glow * vAlpha);
  }
`;
