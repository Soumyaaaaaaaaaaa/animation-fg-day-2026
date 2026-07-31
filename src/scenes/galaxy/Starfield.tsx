"use client";

// ─────────────────────────────────────────────────────────────
//  Starfield — Billions of stars with twinkling shader
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePerformanceStore } from "@/stores/usePerformanceStore";

export function Starfield() {
  const pointsRef = useRef<THREE.Points>(null);
  const profile = usePerformanceStore((s) => s.profile);

  const count = Math.min(profile.maxParticles * 2, 8000);

  const { positions, offsets, brightness, twinkleSpeeds, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const off = new Float32Array(count);
    const brt = new Float32Array(count);
    const spd = new Float32Array(count);
    const col = new Float32Array(count * 3);

    const starColors = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#bbddff"),
      new THREE.Color("#ffeedd"),
      new THREE.Color("#ffaabb"),
    ];

    for (let i = 0; i < count; i++) {
      // Sphere distribution for deep space
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 20 + Math.random() * 150;

      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      off[i] = Math.random();
      brt[i] = 0.4 + Math.random() * 0.6;
      spd[i] = 1.0 + Math.random() * 3.0;

      const c = starColors[Math.floor(Math.random() * starColors.length)];
      col[i * 3]     = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return {
      positions: pos,
      offsets: off,
      brightness: brt,
      twinkleSpeeds: spd,
      colors: col,
    };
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
          attach="attributes-aBrightness"
          array={brightness}
          count={count}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aTwinkleSpeed"
          array={twinkleSpeeds}
          count={count}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aColor"
          array={colors}
          count={count}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={starfieldVert}
        fragmentShader={starfieldFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uTime: { value: 0 },
          uSize: { value: 2.5 },
        }}
      />
    </points>
  );
}

const starfieldVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;

  attribute float aOffset;
  attribute float aBrightness;
  attribute float aTwinkleSpeed;
  attribute vec3 aColor;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec3 pos = position;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);

    float twinkle = sin(uTime * aTwinkleSpeed + aOffset * 6.28) * 0.35 + 0.65;

    gl_PointSize = uSize * aBrightness * twinkle * (250.0 / -mvPos.z);
    gl_PointSize = max(gl_PointSize, 1.0);
    gl_Position = projectionMatrix * mvPos;

    vAlpha = aBrightness * twinkle;
    vColor = aColor;
  }
`;

const starfieldFrag = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = (0.5 - d) * 2.0;
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;
