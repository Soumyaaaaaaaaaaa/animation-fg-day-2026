"use client";

// ─────────────────────────────────────────────────────────────
//  Eye Model — Procedural Geometry & Shader Assignment
// ─────────────────────────────────────────────────────────────

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { 
  irisVertexShader, irisFragmentShader, defaultIrisUniforms,
  scleraVertexShader, scleraFragmentShader,
  corneaVertexShader, corneaFragmentShader, defaultCorneaUniforms
} from "@/components/shaders/eye";

interface EyeModelProps {
  transformProgressRef: React.MutableRefObject<number>;
  pupilDilationRef: React.MutableRefObject<number>;
}

export function EyeModel({ transformProgressRef, pupilDilationRef }: EyeModelProps) {
  const irisMatRef = useRef<THREE.ShaderMaterial>(null);
  const scleraMatRef = useRef<THREE.ShaderMaterial>(null);
  const corneaMatRef = useRef<THREE.ShaderMaterial>(null);

  // Procedural geometries
  const { scleraGeo, irisGeo, corneaGeo } = useMemo(() => {
    // Sclera: Sphere missing the front section where cornea sits
    const sGeo = new THREE.SphereGeometry(1, 64, 64, 0, Math.PI * 2, 0, Math.PI * 0.85);
    
    // Iris: Concave disk placed inside the sclera opening
    const iGeo = new THREE.SphereGeometry(0.9, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.25);
    iGeo.scale(1, 1, 0.4); // Flatten it
    iGeo.translate(0, 0, 0.7); // Move to front
    // Rotate to face forward correctly
    iGeo.rotateX(Math.PI);

    // Cornea: Convex bulge over the iris
    const cGeo = new THREE.SphereGeometry(1.02, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.2);
    // Position it appropriately
    
    return { scleraGeo: sGeo, irisGeo: iGeo, corneaGeo: cGeo };
  }, []);

  // Read refs directly — no React state, no re-renders
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    if (irisMatRef.current) {
      irisMatRef.current.uniforms.uTime.value = time;
      irisMatRef.current.uniforms.uTransformProgress.value = transformProgressRef.current;
      irisMatRef.current.uniforms.uPupilDilation.value = pupilDilationRef.current;
    }
    
    if (scleraMatRef.current) {
      scleraMatRef.current.uniforms.uTime.value = time;
    }
    
    if (corneaMatRef.current) {
      corneaMatRef.current.uniforms.uTime.value = time;
      const mx = state.pointer.x * 2;
      const my = state.pointer.y * 2;
      corneaMatRef.current.uniforms.uLightPos.value.set(5 + mx, 5 + my, 5);
    }
  });

  return (
    <group rotation={[-Math.PI/2, 0, 0]}>
      {/* Sclera */}
      <mesh geometry={scleraGeo}>
        <shaderMaterial
          ref={scleraMatRef}
          vertexShader={scleraVertexShader}
          fragmentShader={scleraFragmentShader}
          uniforms={{ uTime: { value: 0 } }}
        />
      </mesh>
      
      {/* Iris */}
      <mesh geometry={irisGeo}>
        <shaderMaterial
          ref={irisMatRef}
          vertexShader={irisVertexShader}
          fragmentShader={irisFragmentShader}
          uniforms={THREE.UniformsUtils.clone(defaultIrisUniforms)}
        />
      </mesh>

      {/* Cornea (Transparent outer layer) */}
      <mesh geometry={corneaGeo}>
        <shaderMaterial
          ref={corneaMatRef}
          vertexShader={corneaVertexShader}
          fragmentShader={corneaFragmentShader}
          uniforms={THREE.UniformsUtils.clone(defaultCorneaUniforms)}
          transparent={true}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
