"use client";

// ─────────────────────────────────────────────────────────────
//  Dust Particles — Floating atmospheric motes
//  Uses Points with custom shader for soft particle feel
// ─────────────────────────────────────────────────────────────

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dustVertexShader, dustFragmentShader } from "@/components/shaders/ShaderLibrary";
import { randFloat, randSigned } from "@/lib/utils";

interface DustParticlesProps {
  count?: number;
}

/**
 * Atmospheric floating dust particles.
 * Each particle has a unique animation offset and speed
 * so they feel organic, not synchronized.
 */
export function DustParticles({ count = 800 }: DustParticlesProps) {
  const meshRef = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    const offsets   = new Float32Array(count);
    const speeds    = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spread particles through the scene volume
      positions[i * 3 + 0] = randSigned(18);   // x
      positions[i * 3 + 1] = randFloat(0, 6);  // y — float above ground
      positions[i * 3 + 2] = randFloat(-25, 8); // z — full depth

      offsets[i] = Math.random() * Math.PI * 2;
      speeds[i]  = randFloat(0.15, 0.45);
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aOffset",  new THREE.BufferAttribute(offsets, 1));
    geo.setAttribute("aSpeed",   new THREE.BufferAttribute(speeds, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader:   dustVertexShader,
      fragmentShader: dustFragmentShader,
      uniforms: {
        uTime:  { value: 0 },
        uSize:  { value: 2.5 },
        uColor: { value: new THREE.Color("#4a4a6a") },
      },
      transparent: true,
      depthWrite:  false,
      blending:    THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useFrame((_, delta) => {
    if (material.uniforms) {
      material.uniforms.uTime.value += delta;
    }
  });

  return <points ref={meshRef} geometry={geometry} material={material} />;
}
