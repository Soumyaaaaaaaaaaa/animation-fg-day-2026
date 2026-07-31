"use client";

// ─────────────────────────────────────────────────────────────
//  Earth Model — Layered sphere with physically-based atmosphere,
//  procedural surface (land/ocean/ice/city lights), and clouds
// ─────────────────────────────────────────────────────────────

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  atmosphereVertexShader,
  atmosphereFragmentShader,
  earthSurfaceVertexShader,
  earthSurfaceFragmentShader,
  cloudVertexShader,
  cloudFragmentShader,
} from "@/components/shaders/earth";

export function EarthModel() {
  const earthRef = useRef<THREE.Group>(null);
  const surfaceMatRef = useRef<THREE.ShaderMaterial>(null);
  const cloudMatRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (earthRef.current) {
      earthRef.current.rotation.y = t * 0.08; // Earth rotation
    }

    if (surfaceMatRef.current) {
      surfaceMatRef.current.uniforms.uTime.value = t;
    }

    if (cloudMatRef.current) {
      cloudMatRef.current.uniforms.uTime.value = t;
    }
  });

  const sunDir = new THREE.Vector3(1.0, 0.3, 0.8).normalize();

  return (
    <group ref={earthRef}>
      {/* 1. Earth Surface (Land, Ocean, Ice, City Lights) */}
      <mesh>
        <sphereGeometry args={[2.0, 64, 64]} />
        <shaderMaterial
          ref={surfaceMatRef}
          vertexShader={earthSurfaceVertexShader}
          fragmentShader={earthSurfaceFragmentShader}
          uniforms={{
            uTime: { value: 0 },
            uSunDir: { value: sunDir },
            uOceanColor: { value: new THREE.Vector3(0.05, 0.18, 0.45) },
            uLandColor: { value: new THREE.Vector3(0.12, 0.38, 0.15) },
            uIceColor: { value: new THREE.Vector3(0.9, 0.94, 0.98) },
          }}
        />
      </mesh>

      {/* 2. Cloud Layer */}
      <mesh scale={[1.015, 1.015, 1.015]}>
        <sphereGeometry args={[2.0, 64, 64]} />
        <shaderMaterial
          ref={cloudMatRef}
          vertexShader={cloudVertexShader}
          fragmentShader={cloudFragmentShader}
          transparent
          depthWrite={false}
          uniforms={{
            uTime: { value: 0 },
            uSunDir: { value: sunDir },
          }}
        />
      </mesh>

      {/* 3. Atmosphere Rayleigh Scatter Glow */}
      <mesh scale={[1.15, 1.15, 1.15]}>
        <sphereGeometry args={[2.0, 64, 64]} />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uSunDir: { value: sunDir },
            uAtmColor: { value: new THREE.Vector3(0.35, 0.65, 1.0) },
            uSunsetColor: { value: new THREE.Vector3(1.0, 0.45, 0.2) },
            uIntensity: { value: 1.8 },
          }}
        />
      </mesh>
    </group>
  );
}
