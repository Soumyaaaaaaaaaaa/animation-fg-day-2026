"use client";

// ─────────────────────────────────────────────────────────────
//  Planets — Artistically scaled Solar System planets with Sun,
//  Moon, orbits, and cinematic floating camera path.
// ─────────────────────────────────────────────────────────────

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface PlanetData {
  name: string;
  distance: number;
  size: number;
  color: string;
  speed: number;
  hasRing?: boolean;
}

const PLANETS: PlanetData[] = [
  { name: "Mercury", distance: 3.5, size: 0.2, color: "#a5a5a5", speed: 1.2 },
  { name: "Venus",   distance: 5.0, size: 0.35, color: "#e3bb76", speed: 0.8 },
  { name: "Earth",   distance: 7.0, size: 0.4, color: "#4b80ca", speed: 0.6 },
  { name: "Mars",    distance: 9.0, size: 0.28, color: "#c1440e", speed: 0.45 },
  { name: "Jupiter", distance: 12.5, size: 1.1, color: "#b07f35", speed: 0.3 },
  { name: "Saturn",  distance: 16.0, size: 0.9, color: "#e2bf7d", speed: 0.2, hasRing: true },
  { name: "Uranus",  distance: 19.5, size: 0.6, color: "#4b70dd", speed: 0.14 },
  { name: "Neptune", distance: 22.5, size: 0.55, color: "#274687", speed: 0.1 },
];

export function Planets() {
  const groupRef = useRef<THREE.Group>(null);
  const planetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const moonRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Rotate planets in orbits
    PLANETS.forEach((p, i) => {
      const mesh = planetRefs.current[i];
      if (mesh) {
        const angle = t * p.speed * 0.3;
        mesh.position.x = Math.cos(angle) * p.distance;
        mesh.position.z = Math.sin(angle) * p.distance;
        mesh.rotation.y = t * 0.5;

        // Position moon relative to Earth (index 2)
        if (p.name === "Earth" && moonRef.current) {
          const moonAngle = t * 2.0;
          moonRef.current.position.x = mesh.position.x + Math.cos(moonAngle) * 0.8;
          moonRef.current.position.z = mesh.position.z + Math.sin(moonAngle) * 0.8;
          moonRef.current.position.y = mesh.position.y + Math.sin(moonAngle * 0.5) * 0.2;
        }
      }
    });
  });

  return (
    <group ref={groupRef}>
      {/* Sun Core */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshStandardMaterial
          color="#ffaa22"
          emissive="#ff6600"
          emissiveIntensity={2.0}
          roughness={0.2}
        />
      </mesh>

      {/* Sun Corona Glow */}
      <mesh position={[0, 0, 0]} scale={[1.2, 1.2, 1.2]}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial
          color="#ffcc44"
          transparent
          opacity={0.3}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Orbit Rings & Planets */}
      {PLANETS.map((p, i) => (
        <group key={p.name}>
          {/* Orbit Line */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[p.distance - 0.02, p.distance + 0.02, 64]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.08}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Planet Mesh */}
          <mesh
            ref={(el) => {
              planetRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[p.size, 32, 32]} />
            <meshStandardMaterial color={p.color} roughness={0.6} />

            {/* Saturn Ring */}
            {p.hasRing && (
              <mesh rotation={[-Math.PI / 3, 0, 0]}>
                <ringGeometry args={[p.size * 1.3, p.size * 2.2, 32]} />
                <meshStandardMaterial
                  color="#d4b06a"
                  transparent
                  opacity={0.7}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </mesh>
        </group>
      ))}

      {/* Moon */}
      <mesh ref={moonRef}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#cccccc" roughness={0.8} />
      </mesh>
    </group>
  );
}
