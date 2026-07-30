"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const COUNT = 2200;

function createWalkerGeometry() {
  const body = new THREE.CapsuleGeometry(0.12, 0.55, 4, 8);
  const head = new THREE.SphereGeometry(0.13, 8, 8);
  head.translate(0, 0.52, 0);

  const leftLeg = new THREE.CapsuleGeometry(0.05, 0.35, 3, 6);
  leftLeg.translate(-0.07, -0.55, 0);
  const rightLeg = new THREE.CapsuleGeometry(0.05, 0.35, 3, 6);
  rightLeg.translate(0.07, -0.55, 0);

  const leftArm = new THREE.CapsuleGeometry(0.04, 0.32, 3, 6);
  leftArm.translate(-0.2, 0.1, 0);
  const rightArm = new THREE.CapsuleGeometry(0.04, 0.32, 3, 6);
  rightArm.translate(0.2, 0.1, 0);

  const geo = new THREE.BufferGeometry();
  const meshes = [body, head, leftLeg, rightLeg, leftArm, rightArm];

  // Merge via temporary mesh approach for simplicity
  const positions: number[] = [];
  const normals: number[] = [];

  meshes.forEach((g) => {
    g.computeVertexNormals();
    const pos = g.attributes.position.array as Float32Array;
    const nor = g.attributes.normal.array as Float32Array;
    for (let i = 0; i < pos.length; i++) {
      positions.push(pos[i]);
      normals.push(nor[i]);
    }
    g.dispose();
  });

  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

export function CrowdWalkers() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const speeds = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);
    const dirs = new Float32Array(COUNT);
    const scales = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      // Leave a clear aisle around Kinjal at origin-ish
      let x = (Math.random() - 0.5) * 48;
      let z = (Math.random() - 0.5) * 48;
      if (Math.abs(x) < 1.2 && Math.abs(z) < 1.2) {
        x += x >= 0 ? 2.5 : -2.5;
      }
      positions[i * 3] = x;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = z;
      speeds[i] = 0.35 + Math.random() * 1.4;
      phases[i] = Math.random() * Math.PI * 2;
      dirs[i] = Math.random() > 0.5 ? 1 : -1;
      scales[i] = 0.75 + Math.random() * 0.55;
    }

    return { positions, speeds, phases, dirs, scales };
  }, []);

  const geometry = useMemo(() => createWalkerGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#2a2a32"),
        roughness: 0.85,
        metalness: 0.05,
        emissive: new THREE.Color("#0a0a10"),
        emissiveIntensity: 0.15,
      }),
    []
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const { positions, speeds, phases, dirs, scales } = data;

    for (let i = 0; i < COUNT; i++) {
      const sx = scales[i];
      const speed = speeds[i];
      const phase = phases[i];
      const dir = dirs[i];

      let x = positions[i * 3];
      let z = positions[i * 3 + 2];

      // Walk along ±X or ±Z alternating by index
      if (i % 2 === 0) {
        x += Math.sin(t * 0.15 + phase) * 0.002;
        z += dir * speed * 0.016;
        if (z > 24) z = -24;
        if (z < -24) z = 24;
      } else {
        z += Math.sin(t * 0.12 + phase) * 0.002;
        x += dir * speed * 0.016;
        if (x > 24) x = -24;
        if (x < -24) x = 24;
      }

      positions[i * 3] = x;
      positions[i * 3 + 2] = z;

      const bob = Math.abs(Math.sin(t * speed * 4 + phase)) * 0.06;
      const sway = Math.sin(t * speed * 4 + phase) * 0.04;

      dummy.position.set(x, bob, z);
      dummy.scale.setScalar(sx);
      dummy.rotation.set(sway * 0.3, i % 2 === 0 ? (dir > 0 ? 0 : Math.PI) : dir > 0 ? Math.PI / 2 : -Math.PI / 2, sway);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, COUNT]}
      frustumCulled={false}
      castShadow
      receiveShadow
    />
  );
}
