"use client";

// ─────────────────────────────────────────────────────────────
//  Transition Overlay — Handles scene-to-scene dissolves
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSceneStore } from "@/stores/useSceneStore";

export function TransitionOverlay() {
  const isTransitioning = useSceneStore((s) => s.isTransitioning);
  const transitionConfig = useSceneStore((s) => s.transitionConfig);
  const completeTransition = useSceneStore((s) => s.completeTransition);

  // State to hold the black screen while the scene swaps
  const [showBlack, setShowBlack] = useState(false);

  useEffect(() => {
    if (isTransitioning && transitionConfig) {
      // 1. Fade to black
      setShowBlack(true);
      
      // 2. Wait for fade to complete, then swap scenes
      const fadeDuration = (transitionConfig.duration / 2) * 1000;
      
      const swapTimer = setTimeout(() => {
        completeTransition();
        // 3. Fade up from black
        setShowBlack(false);
      }, fadeDuration);

      return () => clearTimeout(swapTimer);
    }
  }, [isTransitioning, transitionConfig, completeTransition]);

  return (
    <AnimatePresence>
      {showBlack && (
        <motion.div
          className="fixed inset-0 z-40 bg-[#000000] pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ 
            duration: transitionConfig ? transitionConfig.duration / 2 : 0.5, 
            ease: "easeInOut" 
          }}
        />
      )}
    </AnimatePresence>
  );
}
