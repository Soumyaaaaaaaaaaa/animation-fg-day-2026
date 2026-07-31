"use client";

// ─────────────────────────────────────────────────────────────
//  Main Character — The girl with Fresnel rim lighting
//
//  Visual signature:
//  - Elegant Fresnel rim: golden-white edge glow
//  - Heartbeat-like light pulse via shader
//  - Subtle bloom via emissive intensity
//  - Human silhouette, slightly more refined than crowd
//  - Animation: still → notices viewer → turns → smiles
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { fresnelVertexShader, fresnelFragmentShader } from "@/components/shaders/fresnel";
import { CROWD_CONFIG } from "@/lib/constants";
import { useSceneStore } from "@/stores/useSceneStore";
import { smoothstep } from "@/lib/utils";

// Time thresholds for character animation states
const NOTICE_TIME   = 18; // seconds into scene — she notices
const TURN_TIME     = 20; // she turns toward camera
const SMILE_TIME    = 23; // she smiles

/**
 * Builds a slightly more refined humanoid geometry for the main character.
 * Slightly taller, with a hair bun detail.
 */
function buildCharacterGeometry(): THREE.BufferGeometry {
  const parts: { geo: THREE.BufferGeometry; tx: number; ty: number; tz: number }[] = [
    // Hair bun (top detail)
    { geo: new THREE.SphereGeometry(0.085, 8, 8), tx: 0,    ty: 1.84, tz: 0 },
    // Head
    { geo: new THREE.SphereGeometry(0.135, 10, 10), tx: 0,  ty: 1.67, tz: 0 },
    // Neck
    { geo: new THREE.CylinderGeometry(0.055, 0.068, 0.15, 7), tx: 0, ty: 1.52, tz: 0 },
    // Torso (slightly narrower, feminine silhouette)
    { geo: new THREE.BoxGeometry(0.28, 0.58, 0.12), tx: 0,  ty: 1.15, tz: 0 },
    // Hips
    { geo: new THREE.BoxGeometry(0.30, 0.20, 0.13), tx: 0,  ty: 0.84, tz: 0 },
    // Left upper leg
    { geo: new THREE.BoxGeometry(0.11, 0.40, 0.10), tx: -0.09, ty: 0.55, tz: 0 },
    // Right upper leg
    { geo: new THREE.BoxGeometry(0.11, 0.40, 0.10), tx:  0.09, ty: 0.55, tz: 0 },
    // Left lower leg
    { geo: new THREE.BoxGeometry(0.09, 0.42, 0.09), tx: -0.09, ty: 0.15, tz: 0 },
    // Right lower leg
    { geo: new THREE.BoxGeometry(0.09, 0.42, 0.09), tx:  0.09, ty: 0.15, tz: 0 },
    // Left arm (slightly away from body)
    { geo: new THREE.BoxGeometry(0.08, 0.45, 0.08), tx: -0.20, ty: 1.10, tz: 0 },
    // Right arm
    { geo: new THREE.BoxGeometry(0.08, 0.45, 0.08), tx:  0.20, ty: 1.10, tz: 0 },
  ];

  const positions: number[] = [];
  const normals:   number[] = [];

  for (const { geo, tx, ty, tz } of parts) {
    geo.translate(tx, ty, tz);
    const posArr  = geo.attributes.position.array as Float32Array;
    const normArr = geo.attributes.normal?.array as Float32Array | undefined;
    for (let i = 0; i < posArr.length;  i++) positions.push(posArr[i]);
    if (normArr) for (let i = 0; i < normArr.length; i++) normals.push(normArr[i]);
    geo.dispose();
  }

  const result = new THREE.BufferGeometry();
  result.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  if (normals.length) result.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  result.computeVertexNormals();
  return result;
}

export function MainCharacter() {
  const meshRef      = useRef<THREE.Mesh>(null);
  const groupRef     = useRef<THREE.Group>(null);
  const materialRef  = useRef<THREE.ShaderMaterial | null>(null);

  // Use scene elapsed time from store
  const sceneProgress = useSceneStore((s) => s.sceneProgress);

  const { geometry, material } = useMemo(() => {
    const geo = buildCharacterGeometry();

    const mat = new THREE.ShaderMaterial({
      vertexShader:   fresnelVertexShader,
      fragmentShader: fresnelFragmentShader,
      uniforms: {
        uTime:               { value: 0 },
        uFresnelBias:        { value: 0.02 },
        uFresnelScale:       { value: 1.0 },
        uFresnelPower:       { value: 2.5 },
        uGlowColor:          { value: new THREE.Color("#f5d48a") },
        uHeartbeatIntensity: { value: 1.2 },
        uOpacity:            { value: 1.0 },
        uBaseColor:          { value: new THREE.Color("#141018") },
      },
      transparent: true,
      side: THREE.FrontSide,
      depthWrite: true,
    });

    materialRef.current = mat;
    return { geometry: geo, material: mat };
  }, []);

  useFrame((state, delta) => {
    const mat = material as THREE.ShaderMaterial;
    const group = groupRef.current;
    if (!mat.uniforms || !group) return;

    const elapsed = state.clock.elapsedTime;
    mat.uniforms.uTime.value = elapsed;

    // ── Character Animation State Machine ─────────────────────
    // Phase 1: Still (before NOTICE_TIME)
    // Phase 2: Notices — subtle posture shift (NOTICE_TIME → TURN_TIME)
    // Phase 3: Turns toward camera (TURN_TIME → SMILE_TIME)
    // Phase 4: Smile (static position, glow intensifies)

    const turnProgress  = smoothstep(TURN_TIME, SMILE_TIME, elapsed);
    const noticeProgress = smoothstep(NOTICE_TIME, TURN_TIME, elapsed);

    // Rotate to face camera (Y-axis rotation from -0.3 → 0)
    group.rotation.y = -0.30 * (1 - turnProgress);

    // Gentle head lift as she notices
    group.position.y = noticeProgress * 0.03;

    // Intensify glow as she smiles
    const smileGlow = smoothstep(SMILE_TIME, SMILE_TIME + 3, elapsed);
    mat.uniforms.uHeartbeatIntensity.value = 1.2 + smileGlow * 0.8;
    mat.uniforms.uFresnelScale.value = 1.0 + smileGlow * 0.4;

    // Breathing subtle body sway
    group.rotation.z = Math.sin(elapsed * 0.35) * 0.005;
  });

  const [cx, cy, cz] = CROWD_CONFIG.CHARACTER_POSITION;

  return (
    <group
      ref={groupRef}
      position={[cx, cy, cz]}
      rotation={[0, -0.3, 0]} // initially looking slightly away
    >
      <mesh
        ref={meshRef}
        geometry={geometry}
        material={material}
        castShadow={false}
      />
    </group>
  );
}
