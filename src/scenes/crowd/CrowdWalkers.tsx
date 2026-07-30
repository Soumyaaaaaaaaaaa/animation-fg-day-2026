"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const COUNT = 1800;

function createWalkerGeometry() {
  const body = new THREE.CapsuleGeometry(0.12, 0.5, 3, 6);
  const head = new THREE.SphereGeometry(0.12, 6, 6);
  head.translate(0, 0.48, 0);

  const leftLeg = new THREE.CapsuleGeometry(0.045, 0.3, 2, 4);
  leftLeg.translate(-0.065, -0.5, 0);
  const rightLeg = new THREE.CapsuleGeometry(0.045, 0.3, 2, 4);
  rightLeg.translate(0.065, -0.5, 0);

  const leftArm = new THREE.CapsuleGeometry(0.035, 0.28, 2, 4);
  leftArm.translate(-0.18, 0.08, 0);
  const rightArm = new THREE.CapsuleGeometry(0.035, 0.28, 2, 4);
  rightArm.translate(0.18, 0.08, 0);

  const merged = mergeGeometries(
    [body, head, leftLeg, rightLeg, leftArm, rightArm],
    false
  );

  body.dispose();
  head.dispose();
  leftLeg.dispose();
  rightLeg.dispose();
  leftArm.dispose();
  rightArm.dispose();

  if (!merged) {
    return new THREE.CapsuleGeometry(0.12, 0.7, 3, 6);
  }

  merged.computeVertexNormals();
  return merged;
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
      let x = (Math.random() - 0.5) * 46;
      const z = (Math.random() - 0.5) * 46;
      if (Math.abs(x) < 1.4 && Math.abs(z) < 1.4) {
        x += x >= 0 ? 2.8 : -2.8;
      }
      positions[i * 3] = x;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = z;
      speeds[i] = 0.4 + Math.random() * 1.35;
      phases[i] = Math.random() * Math.PI * 2;
      dirs[i] = Math.random() > 0.5 ? 1 : -1;
      scales[i] = 0.7 + Math.random() * 0.55;
    }

    return { positions, speeds, phases, dirs, scales };
  }, []);

  const geometry = useMemo(() => createWalkerGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#2a2a32"),
        roughness: 0.88,
        metalness: 0.04,
        emissive: new THREE.Color("#08080e"),
        emissiveIntensity: 0.12,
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

      if (i % 2 === 0) {
        x += Math.sin(t * 0.15 + phase) * 0.002;
        z += dir * speed * 0.016;
        if (z > 23) z = -23;
        if (z < -23) z = 23;
      } else {
        z += Math.sin(t * 0.12 + phase) * 0.002;
        x += dir * speed * 0.016;
        if (x > 23) x = -23;
        if (x < -23) x = 23;
      }

      positions[i * 3] = x;
      positions[i * 3 + 2] = z;

      const bob = Math.abs(Math.sin(t * speed * 4 + phase)) * 0.055;
      const sway = Math.sin(t * speed * 4 + phase) * 0.035;

      dummy.position.set(x, bob, z);
      dummy.scale.setScalar(sx);
      dummy.rotation.set(
        sway * 0.25,
        i % 2 === 0
          ? dir > 0
            ? 0
            : Math.PI
          : dir > 0
            ? Math.PI / 2
            : -Math.PI / 2,
        sway
      );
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
