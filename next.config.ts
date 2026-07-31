import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["@react-three/fiber", "@react-three/drei", "three", "gsap"],
  },
  // Transpile Three.js for proper tree-shaking
  transpilePackages: ["three"],
};

export default nextConfig;
