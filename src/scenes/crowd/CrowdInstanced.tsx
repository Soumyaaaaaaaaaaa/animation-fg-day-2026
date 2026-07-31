"use client";

// ─────────────────────────────────────────────────────────────
//  CrowdInstanced — GPU-instanced crowd of human silhouettes
//
//  Architecture:
//  - Humanoid figure built from 3 merged geometries:
//    head (sphere), torso (capsule/box), legs (two boxes)
//  - Single InstancedMesh with custom animated shader
//  - Per-instance attributes: animation offset, wind phase
//  - 2,000–5,000 instances depending on quality tier
// ─────────────────────────────────────────────────────────────

import { useMemo, useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { crowdVertexShader, crowdFragmentShader, defaultCrowdUniforms } from "@/components/shaders/crowd";
import { CROWD_CONFIG } from "@/lib/constants";
import { randFloat, randSigned, randInt } from "@/lib/utils";
import { usePerformanceStore } from "@/stores/usePerformanceStore";

// ── Humanoid Geometry Builder ──────────────────────────────────
/**
 * Builds a stylized humanoid silhouette geometry by merging:
 * head, neck, torso, hips, upper legs, lower legs.
 * Geometry is centered at world Y=0 (feet on ground).
 */
function buildHumanoidGeometry(): THREE.BufferGeometry {
  const merged = new THREE.BufferGeometry();
  const parts: THREE.BufferGeometry[] = [];

  // Head
  const head = new THREE.SphereGeometry(0.13, 8, 8);
  head.translate(0, 1.63, 0);
  parts.push(head);

  // Neck
  const neck = new THREE.CylinderGeometry(0.055, 0.065, 0.14, 6);
  neck.translate(0, 1.5, 0);
  parts.push(neck);

  // Torso
  const torso = new THREE.BoxGeometry(0.32, 0.55, 0.14);
  torso.translate(0, 1.15, 0);
  parts.push(torso);

  // Hips
  const hips = new THREE.BoxGeometry(0.28, 0.22, 0.12);
  hips.translate(0, 0.84, 0);
  parts.push(hips);

  // Left upper leg
  const legUL = new THREE.BoxGeometry(0.11, 0.38, 0.10);
  legUL.translate(-0.08, 0.56, 0);
  parts.push(legUL);

  // Right upper leg
  const legUR = new THREE.BoxGeometry(0.11, 0.38, 0.10);
  legUR.translate(0.08, 0.56, 0);
  parts.push(legUR);

  // Left lower leg
  const legLL = new THREE.BoxGeometry(0.09, 0.40, 0.09);
  legLL.translate(-0.08, 0.17, 0);
  parts.push(legLL);

  // Right lower leg
  const legLR = new THREE.BoxGeometry(0.09, 0.40, 0.09);
  legLR.translate(0.08, 0.17, 0);
  parts.push(legLR);

  // Merge all geometries
  const mergedGeo = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return mergedGeo;
}

/** Simple geometry merge without the drei dependency */
function mergeGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals:   number[] = [];
  const uvs:       number[] = [];

  for (const geo of geos) {
    const posArr = geo.attributes.position.array as Float32Array;
    const normArr = geo.attributes.normal?.array as Float32Array | undefined;
    const uvArr  = geo.attributes.uv?.array as Float32Array | undefined;

    for (let i = 0; i < posArr.length; i++) positions.push(posArr[i]);
    if (normArr) for (let i = 0; i < normArr.length; i++) normals.push(normArr[i]);
    if (uvArr)   for (let i = 0; i < uvArr.length;  i++) uvs.push(uvArr[i]);
  }

  // Rebuild indices from non-indexed geometries
  let offset = 0;
  const indices: number[] = [];
  for (const geo of geos) {
    const count = geo.attributes.position.count;
    if (geo.index) {
      const idxArr = geo.index.array as Uint16Array;
      for (let i = 0; i < idxArr.length; i++) indices.push(idxArr[i] + offset);
    }
    offset += count;
  }

  const result = new THREE.BufferGeometry();
  result.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  if (normals.length) result.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  if (uvs.length)     result.setAttribute("uv",     new THREE.Float32BufferAttribute(uvs, 2));
  if (indices.length) result.setIndex(indices);

  result.computeVertexNormals();
  return result;
}

// ── Component ──────────────────────────────────────────────────

interface CrowdInstancedProps {
  /** World-space position to exclude (main character's position) */
  excludeRadius?: number;
  excludePosition?: [number, number, number];
}

export function CrowdInstanced({
  excludeRadius = 1.5,
  excludePosition = [0, 0, -8],
}: CrowdInstancedProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const profile = usePerformanceStore((s) => s.profile);

  const instanceCount = Math.min(profile.maxInstances, 3000);

  const { geometry, material, positions } = useMemo(() => {
    const geo = buildHumanoidGeometry();

    // Per-instance data attributes
    const animOffsets = new Float32Array(instanceCount);
    const windPhases  = new Float32Array(instanceCount);

    for (let i = 0; i < instanceCount; i++) {
      animOffsets[i] = Math.random() * Math.PI * 2;
      windPhases[i]  = Math.random() * Math.PI * 2;
    }

    geo.setAttribute("aAnimOffset", new THREE.InstancedBufferAttribute(animOffsets, 1));
    geo.setAttribute("aWindPhase",  new THREE.InstancedBufferAttribute(windPhases, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader:   crowdVertexShader,
      fragmentShader: crowdFragmentShader,
      uniforms: {
        ...Object.fromEntries(
          Object.entries(defaultCrowdUniforms).map(([k, v]) => [k, { value: v.value }])
        ),
      },
      transparent: true,
      side: THREE.FrontSide,
    });

    // Distribute instances in a grid with jitter
    const rows = CROWD_CONFIG.ROWS;
    const cols = CROWD_CONFIG.COLS;
    const instancePositions: THREE.Vector3[] = [];
    const dummy = new THREE.Object3D();

    let idx = 0;
    for (let r = 0; r < rows && idx < instanceCount; r++) {
      for (let c = 0; c < cols && idx < instanceCount; c++) {
        const x = (c - cols / 2) * CROWD_CONFIG.SPREAD_X + randSigned(CROWD_CONFIG.JITTER);
        const z = -r * CROWD_CONFIG.SPREAD_Z + randSigned(CROWD_CONFIG.JITTER * 0.5);
        const y = 0;

        const worldPos = new THREE.Vector3(x, y, z);

        // Skip instances too close to main character's position
        const excl = new THREE.Vector3(...excludePosition);
        if (worldPos.distanceTo(excl) < excludeRadius) continue;

        // Scale variance (height variation)
        const scaleY = 1 + randSigned(CROWD_CONFIG.HEIGHT_VARIANCE);
        const scaleX = 0.85 + Math.random() * 0.3;

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, randSigned(0.3), 0);
        dummy.scale.set(scaleX, scaleY, scaleX);
        dummy.updateMatrix();

        instancePositions.push(worldPos);
        idx++;
      }
    }

    return { geometry: geo, material: mat, positions: instancePositions };
  }, [instanceCount, excludeRadius, excludePosition]);

  // Write matrices after mount
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < positions.length; i++) {
      const p = positions[i];
      const scaleY = 1 + (Math.random() * 2 - 1) * CROWD_CONFIG.HEIGHT_VARIANCE;
      const scaleX = 0.85 + Math.random() * 0.3;
      dummy.position.copy(p);
      dummy.rotation.set(0, (Math.random() * 2 - 1) * 0.3, 0);
      dummy.scale.set(scaleX, scaleY, scaleX);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.count = positions.length;
  }, [positions]);

  // Animate uniforms
  useFrame((_, delta) => {
    const mat = material as THREE.ShaderMaterial;
    if (mat.uniforms?.uTime) {
      mat.uniforms.uTime.value += delta;
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, instanceCount]}
      frustumCulled={false}
      castShadow={false}
      receiveShadow={false}
    />
  );
}
