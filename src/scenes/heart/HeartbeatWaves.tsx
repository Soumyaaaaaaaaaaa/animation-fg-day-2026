"use client";

// ─────────────────────────────────────────────────────────────
//  Heartbeat Waves — Expanding rings & light particles emitting
//  from each heartbeat pulse
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePerformanceStore } from "@/stores/usePerformanceStore";

export function HeartbeatWaves() {
  const particlesRef = useRef<THREE.Points>(null);
  const wave1Ref = useRef<THREE.Mesh>(null);
  const wave2Ref = useRef<THREE.Mesh>(null);
  const profile = usePerformanceStore((s) => s.profile);

  const count = Math.min(profile.maxParticles, 1200);

  const { positions, offsets, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const off = new Float32Array(count);
    const spd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      const r = 0.5 + Math.random() * 6;

      pos[i * 3]     = Math.cos(theta) * Math.cos(phi) * r;
      pos[i * 3 + 1] = Math.sin(phi) * r * 0.8;
      pos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;

      off[i] = Math.random() * Math.PI * 2;
      spd[i] = 0.5 + Math.random() * 1.5;
    }

    return { positions: pos, offsets: off, speeds: spd };
  }, [count]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const beat = Math.pow(Math.sin(t * 7.5398) * 0.5 + 0.5, 4.0);

    if (particlesRef.current) {
      const mat = particlesRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uBeat.value = beat;
    }

    // Expand wave rings on beat
    if (wave1Ref.current) {
      const wavePhase = (t * 1.2) % 1.0;
      const scale = 1 + wavePhase * 8;
      wave1Ref.current.scale.set(scale, scale, scale);
      const mat = wave1Ref.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - wavePhase) * 0.4;
    }

    if (wave2Ref.current) {
      const wavePhase = ((t * 1.2) + 0.5) % 1.0;
      const scale = 1 + wavePhase * 8;
      wave2Ref.current.scale.set(scale, scale, scale);
      const mat = wave2Ref.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - wavePhase) * 0.4;
    }
  });

  return (
    <group>
      {/* Heartbeat pulse particles */}
      <points ref={particlesRef}>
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
          vertexShader={waveParticleVert}
          fragmentShader={waveParticleFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uBeat: { value: 0 },
            uSize: { value: 4.0 },
            uColor: { value: new THREE.Color(1.0, 0.35, 0.55) },
          }}
        />
      </points>

      {/* Expanding ring 1 */}
      <mesh ref={wave1Ref} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.0, 64]} />
        <meshBasicMaterial
          color="#ff4466"
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Expanding ring 2 */}
      <mesh ref={wave2Ref} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.0, 64]} />
        <meshBasicMaterial
          color="#ff88aa"
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

const waveParticleVert = /* glsl */ `
  uniform float uTime;
  uniform float uBeat;
  uniform float uSize;

  attribute float aOffset;
  attribute float aSpeed;

  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // React to heartbeat pulse
    vec3 dir = normalize(pos);
    pos += dir * uBeat * aSpeed * 0.4;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * (1.0 + uBeat * 1.5) * (180.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    vAlpha = (0.3 + uBeat * 0.7) * clamp(1.0 + mvPos.z / 25.0, 0.0, 1.0);
  }
`;

const waveParticleFrag = /* glsl */ `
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
