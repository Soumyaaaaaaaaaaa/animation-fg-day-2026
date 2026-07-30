"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useExperienceStore } from "@/store/experienceStore";
import { LoadingScreen } from "@/scenes/loading/LoadingScreen";
import { CrowdScene } from "@/scenes/crowd/CrowdScene";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { MuteToggle } from "@/components/ui/MuteToggle";
import { audio } from "@/lib/audio";

export function Experience() {
  const currentScene = useExperienceStore((s) => s.currentScene);
  const isMuted = useExperienceStore((s) => s.isMuted);
  const completeTransition = useExperienceStore((s) => s.completeTransition);

  useEffect(() => {
    audio.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    const t = window.setTimeout(() => completeTransition(), 700);
    return () => window.clearTimeout(t);
  }, [currentScene, completeTransition]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#030008] text-white">
      <CustomCursor />
      <GrainOverlay />
      <MuteToggle />

      <AnimatePresence mode="wait">
        {currentScene === "loading" && (
          <motion.div
            key="loading"
            className="absolute inset-0"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(16px)", scale: 1.03 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <LoadingScreen />
          </motion.div>
        )}

        {currentScene === "crowd" && (
          <motion.div
            key="crowd"
            className="absolute inset-0"
            initial={{ opacity: 0, filter: "blur(24px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.15, filter: "blur(20px)" }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <CrowdScene />
          </motion.div>
        )}

        {currentScene === "eye" && (
          <motion.div
            key="eye"
            className="absolute inset-0 flex items-center justify-center bg-[#030008]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <p className="font-mono text-xs tracking-[0.4em] text-pink-300/50">
              SCENE 02 — THE EYE · COMING NEXT
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
