"use client";

// ─────────────────────────────────────────────────────────────
//  Heart Model — Parametric Living Light Sculpture
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { heartVertexShader, heartFragmentShader } from "@/components/shaders/heart";

export function HeartModel() {
  const meshRef = useRef<THREE.Mesh>(null);

  // Generate parametric heart geometry
  const geometry = useMemo(() => {
    // Standard 3D parametric heart formula
    // x = 16 sin^3(t) sin(p)
    // y = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)
    // z = 16 sin^3(t) cos(p)
    const uSegments = 64;
    const vSegments = 64;

    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array((uSegments + 1) * (vSegments + 1) * 3);
    const uvs = new Float32Array((uSegments + 1) * (vSegments + 1) * 2);
    const indices = [];

    let index = 0;
    for (let i = 0; i <= uSegments; i++) {
      const u = (i / uSegments) * Math.PI; // 0 to PI
      for (let j = 0; j <= vSegments; j++) {
        const v = (j / vSegments) * Math.PI * 2; // 0 to 2PI

        // Parametric equations
        const sinU = Math.sin(u);
        const cosU = Math.cos(u);
        const sinV = Math.sin(v);
        const cosV = Math.cos(v);

        // Heart profile curve
        const x = 16 * Math.pow(sinU, 3) * sinV;
        const y = 13 * cosU - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
        const z = 16 * Math.pow(sinU, 3) * cosV;

        // Scale down to world unit fit
        const scale = 0.08;
        positions[index * 3]     = x * scale;
        positions[index * 3 + 1] = y * scale + 0.2; // slight shift up
        positions[index * 3 + 2] = z * scale;

        uvs[index * 2]     = i / uSegments;
        uvs[index * 2 + 1] = j / vSegments;

        index++;
      }
    }

    for (let i = 0; i < uSegments; i++) {
      for (let j = 0; j < vSegments; j++) {
        const first = i * (vSegments + 1) + j;
        const second = first + vSegments + 1;

        indices.push(first, second, first + 1);
        indices.push(second, second + 1, first + 1);
      }
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    return geo;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.ShaderMaterial;
    const t = state.clock.elapsedTime;

    mat.uniforms.uTime.value = t;

    // Heartbeat timing (72 BPM ~ 1.2 Hz)
    const beatPhase = t * 7.5398; // 2 * PI * 1.2
    mat.uniforms.uBeatPhase.value = beatPhase;

    // Subtle gentle float rotation
    meshRef.current.rotation.y = Math.sin(t * 0.3) * 0.15;
    meshRef.current.rotation.z = Math.cos(t * 0.2) * 0.05;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} position={[0, 0, 0]}>
      <shaderMaterial
        vertexShader={heartVertexShader}
        fragmentShader={heartFragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        uniforms={{
          uTime: { value: 0 },
          uBeatPhase: { value: 0 },
          uBeatIntensity: { value: 1.2 },
          uCoreColor: { value: new THREE.Vector3(0.9, 0.15, 0.3) },
          uGlowColor: { value: new THREE.Vector3(1.0, 0.4, 0.6) },
          uRimColor: { value: new THREE.Vector3(1.0, 0.7, 0.8) },
          uTranslucency: { value: 0.8 },
        }}
      />
    </mesh>
  );
}
