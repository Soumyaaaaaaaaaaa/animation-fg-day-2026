"use client";

// ─────────────────────────────────────────────────────────────
//  Neurons — Procedural neuron network
//  Props updated: syncProgressRef instead of syncProgress value
// ─────────────────────────────────────────────────────────────

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { neuronVertexShader, neuronFragmentShader } from "@/components/shaders/neural";

interface Branch {
  points: THREE.Vector3[];
  radius: number;
  depth: number;
}

function generateBranches(
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  length: number,
  radius: number,
  depth: number,
  maxDepth: number,
  branches: Branch[]
): void {
  if (depth > maxDepth) return;

  const segments = 8;
  const points: THREE.Vector3[] = [origin.clone()];

  let current = origin.clone();
  const segLen = length / segments;

  for (let i = 0; i < segments; i++) {
    const wobble = new THREE.Vector3(
      (Math.random() - 0.5) * 0.4,
      (Math.random() - 0.5) * 0.4,
      (Math.random() - 0.5) * 0.4
    );
    const dir = direction.clone().add(wobble).normalize();
    current = current.clone().add(dir.multiplyScalar(segLen));
    points.push(current.clone());
  }

  branches.push({ points, radius, depth });

  const branchCount = depth < 2 ? 3 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2);

  for (let i = 0; i < branchCount; i++) {
    const branchIdx = Math.floor(Math.random() * (segments - 2)) + 2;
    const branchOrigin = points[branchIdx];
    const spreadAngle = 0.5 + Math.random() * 0.8;
    const phi = Math.random() * Math.PI * 2;
    const newDir = new THREE.Vector3(
      direction.x + Math.cos(phi) * spreadAngle,
      direction.y + Math.sin(phi) * spreadAngle * 0.5,
      direction.z + (Math.random() - 0.5) * spreadAngle
    ).normalize();

    generateBranches(branchOrigin, newDir, length * 0.65, radius * 0.6, depth + 1, maxDepth, branches);
  }
}

interface NeuronConfig {
  position: [number, number, number];
  scale: number;
  color: [number, number, number];
  glowColor: [number, number, number];
  pulsePhase: number;
}

const NEURON_CONFIGS: NeuronConfig[] = [
  { position: [0, 0, 0],     scale: 1.0,  color: [0.1, 0.2, 0.5],  glowColor: [0.2, 0.5, 1.0],  pulsePhase: 0 },
  { position: [-4, 2, -5],   scale: 0.8,  color: [0.15, 0.15, 0.45], glowColor: [0.3, 0.4, 0.9], pulsePhase: 1.2 },
  { position: [5, -1, -8],   scale: 0.7,  color: [0.08, 0.25, 0.55], glowColor: [0.15, 0.55, 1.0], pulsePhase: 2.5 },
  { position: [-3, -3, -12], scale: 0.6,  color: [0.12, 0.18, 0.48], glowColor: [0.25, 0.45, 0.95], pulsePhase: 3.8 },
  { position: [6, 3, -15],   scale: 0.5,  color: [0.1, 0.22, 0.52],  glowColor: [0.2, 0.5, 1.0],   pulsePhase: 5.0 },
];

interface SingleNeuronProps {
  config: NeuronConfig;
  syncProgressRef: React.MutableRefObject<number>;
}

function SingleNeuron({ config, syncProgressRef }: SingleNeuronProps) {
  const materialsRef = useRef<THREE.ShaderMaterial[]>([]);

  const { somaGeometry, branchMeshes } = useMemo(() => {
    const soma = new THREE.IcosahedronGeometry(0.4 * config.scale, 3);
    const branches: Branch[] = [];
    const numPrimaryDirs = 5 + Math.floor(Math.random() * 3);

    for (let i = 0; i < numPrimaryDirs; i++) {
      const theta = (i / numPrimaryDirs) * Math.PI * 2 + Math.random() * 0.3;
      const phi = Math.random() * Math.PI;
      const dir = new THREE.Vector3(
        Math.cos(theta) * Math.sin(phi),
        Math.cos(phi) * 0.5,
        Math.sin(theta) * Math.sin(phi)
      ).normalize();

      generateBranches(new THREE.Vector3(0, 0, 0), dir, 1.5 * config.scale, 0.06 * config.scale, 0, 4, branches);
    }

    const meshData = branches.map((branch) => {
      const curve = new THREE.CatmullRomCurve3(branch.points);
      return new THREE.TubeGeometry(
        curve,
        Math.max(4, branch.points.length * 2),
        Math.max(0.008, branch.radius),
        6,
        false
      );
    });

    return { somaGeometry: soma, branchMeshes: meshData };
  }, [config.scale]);

  // Read ref directly inside useFrame — no state, no re-renders
  useFrame((state) => {
    if (materialsRef.current.length === 0) return;
    const t = state.clock.elapsedTime;
    const sync = syncProgressRef.current;

    materialsRef.current.forEach((mat) => {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uSyncProgress.value = sync;
    });
  });

  const createMaterial = (pulsePhase: number) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: neuronVertexShader,
      fragmentShader: neuronFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uPulsePhase: { value: config.pulsePhase + pulsePhase },
        uCoreColor: { value: new THREE.Vector3(...config.color) },
        uGlowColor: { value: new THREE.Vector3(...config.glowColor) },
        uEmissiveIntensity: { value: 1.5 },
        uSyncProgress: { value: 0 },
      },
    });
    materialsRef.current.push(mat);
    return mat;
  };

  return (
    <group position={config.position}>
      <mesh geometry={somaGeometry}>
        <primitive object={createMaterial(0)} attach="material" />
      </mesh>
      {branchMeshes.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <primitive object={createMaterial(i * 0.5)} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

interface NeuronsProps {
  syncProgressRef: React.MutableRefObject<number>;
}

export function Neurons({ syncProgressRef }: NeuronsProps) {
  return (
    <group>
      {NEURON_CONFIGS.map((config, i) => (
        <SingleNeuron key={i} config={config} syncProgressRef={syncProgressRef} />
      ))}
    </group>
  );
}
