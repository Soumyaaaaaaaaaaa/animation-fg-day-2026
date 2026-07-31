"use client";

// ─────────────────────────────────────────────────────────────
//  Eye Environment — Cinematic Lighting
// ─────────────────────────────────────────────────────────────

export function EyeEnvironment() {
  return (
    <>
      <color attach="background" args={["#050303"]} />
      
      <ambientLight intensity={0.15} color="#2a1f1f" />
      
      {/* Warm key light */}
      <spotLight 
        position={[2, 4, 3]} 
        intensity={2.5} 
        color="#f5d48a" 
        angle={0.3} 
        penumbra={1} 
        distance={20}
      />
      
      {/* Cool rim light / fill */}
      <spotLight 
        position={[-3, -1, 2]} 
        intensity={0.8} 
        color="#6b8cae" 
        angle={0.5} 
        penumbra={1} 
      />

      {/* Tiny point light for striking specular reflection on the cornea */}
      <pointLight 
        position={[0.5, 0.5, 2.5]} 
        intensity={0.4} 
        color="#ffffff" 
        distance={5}
      />
    </>
  );
}
