"use client";

// ─────────────────────────────────────────────────────────────
//  Letter Scene — Scene 12: Handwritten Love Letter Payload
// ─────────────────────────────────────────────────────────────

import { Suspense, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { paperVertexShader, paperFragmentShader, ambientParticleVertexShader, ambientParticleFragmentShader } from "@/components/shaders/letter";

export function LetterScene() {
  const { camera } = useThree();
  const paperMatRef = useRef<THREE.ShaderMaterial>(null);
  const particlesRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Stable camera for comfortable reading
    camera.position.set(0, 0, 5);
    camera.lookAt(0, 0, 0);

    if (paperMatRef.current) {
      paperMatRef.current.uniforms.uTime.value = t;
    }

    if (particlesRef.current) {
      const mat = particlesRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = t;
    }
  });

  return (
    <Suspense fallback={null}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 4, 5]} intensity={1.0} color="#fffaee" />

      {/* 3D Paper Backdrop Plane */}
      <mesh position={[0, 0, -0.5]}>
        <planeGeometry args={[7.5, 9.5, 32, 32]} />
        <shaderMaterial
          ref={paperMatRef}
          vertexShader={paperVertexShader}
          fragmentShader={paperFragmentShader}
          uniforms={{
            uTime: { value: 0 },
            uPaperColor: { value: new THREE.Vector3(0.96, 0.94, 0.89) },
            uLightDir: { value: new THREE.Vector3(0.3, 0.8, 0.5) },
            uGrainIntensity: { value: 0.03 },
          }}
        />
      </mesh>

      {/* Soft Ambient Gold Particles Floating in Background */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={particlePositions}
            count={200}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aOffset"
            array={particleOffsets}
            count={200}
            itemSize={1}
          />
          <bufferAttribute
            attach="attributes-aSpeed"
            array={particleSpeeds}
            count={200}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={ambientParticleVertexShader}
          fragmentShader={ambientParticleFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uSize: { value: 3.5 },
            uColor: { value: new THREE.Color(0.95, 0.85, 0.6) },
          }}
        />
      </points>
    </Suspense>
  );
}

// Particle attributes
const count = 200;
const particlePositions = new Float32Array(count * 3);
const particleOffsets = new Float32Array(count);
const particleSpeeds = new Float32Array(count);

for (let i = 0; i < count; i++) {
  particlePositions[i * 3]     = (Math.random() - 0.5) * 12;
  particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
  particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 6;

  particleOffsets[i] = Math.random() * Math.PI * 2;
  particleSpeeds[i] = 0.2 + Math.random() * 0.4;
}

export default LetterScene;
