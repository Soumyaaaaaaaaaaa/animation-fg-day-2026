"use client";

// ─────────────────────────────────────────────────────────────
//  Neural Impulses — Animated light pulses
//  FIX: accepts syncProgressRef (MutableRefObject) instead of
//  syncProgress (number), avoiding re-renders on value changes.
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePerformanceStore } from "@/stores/usePerformanceStore";

interface NeuralImpulsesProps {
  syncProgressRef: React.MutableRefObject<number>;
}

export function NeuralImpulses({ syncProgressRef }: NeuralImpulsesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const profile = usePerformanceStore((s) => s.profile);

  const count = Math.min(profile.maxParticles, 2000);

  const { positions, offsets, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const off = new Float32Array(count);
    const spd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const r = 1 + Math.random() * 12;

      pos[i * 3]     = Math.cos(theta) * Math.sin(phi) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r * 0.5;
      pos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;

      off[i] = Math.random();
      spd[i] = 0.3 + Math.random() * 0.7;
    }

    return { positions: pos, offsets: off, speeds: spd };
  }, [count]);

  // Read ref directly inside useFrame — no React state involved
  useFrame((state) => {
    if (!pointsRef.current) return;
    const mat = pointsRef.current.material as THREE.ShaderMaterial;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uSyncProgress.value = syncProgressRef.current;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-aOffset" array={offsets} count={count} itemSize={1} />
        <bufferAttribute attach="attributes-aSpeed" array={speeds} count={count} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={impulseVert}
        fragmentShader={impulseFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uTime: { value: 0 },
          uSize: { value: 4.0 },
          uColor: { value: new THREE.Color(0.4, 0.75, 1.0) },
          uSyncProgress: { value: 0 },
        }}
      />
    </points>
  );
}

const impulseVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uSyncProgress;

  attribute float aOffset;
  attribute float aSpeed;

  varying float vAlpha;
  varying float vGlow;

  void main() {
    vec3 pos = position;

    float baseTravel = fract(uTime * aSpeed * 0.5 + aOffset);
    float heartbeat = sin(uTime * 4.5) * 0.5 + 0.5;
    heartbeat = pow(heartbeat, 6.0);
    float syncedTravel = heartbeat;

    float travel = mix(baseTravel, syncedTravel, uSyncProgress);

    vec3 dir = normalize(pos);
    pos += dir * travel * 0.5;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float pulse = smoothstep(0.0, 0.15, travel) * smoothstep(0.5, 0.15, travel);

    gl_PointSize = uSize * (1.0 + pulse * 2.0) * (200.0 / max(-mvPos.z, 1.0));
    gl_PointSize = max(gl_PointSize, 1.0);
    gl_Position = projectionMatrix * mvPos;

    vGlow = pulse;
    vAlpha = pulse * 0.8 + 0.1;
  }
`;

const impulseFrag = /* glsl */ `
  uniform vec3 uColor;

  varying float vAlpha;
  varying float vGlow;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float softness = 1.0 - smoothstep(0.0, 0.5, d);
    float glow = softness * softness;

    vec3 color = uColor * (1.0 + vGlow * 3.0);
    gl_FragColor = vec4(color, glow * vAlpha);
  }
`;
