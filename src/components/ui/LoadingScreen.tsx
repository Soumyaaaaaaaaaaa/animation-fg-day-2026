"use client";

// ─────────────────────────────────────────────────────────────
//  Loading Screen — Cinematic loading experience
//  Shows before the 3D canvas is ready
// ─────────────────────────────────────────────────────────────

import { motion, AnimatePresence } from "framer-motion";
import { useSceneStore } from "@/stores/useSceneStore";
import { useEffect, useState } from "react";

export function LoadingScreen() {
  const isLoaded     = useSceneStore((s) => s.isLoaded);
  const isStarted    = useSceneStore((s) => s.isStarted);
  const setStarted   = useSceneStore((s) => s.setStarted);
  const setInteracted = useSceneStore((s) => s.setInteracted);
  const [showEnter, setShowEnter] = useState(false);

  useEffect(() => {
    // Show "Begin" button after assets are ready
    if (isLoaded) {
      const t = setTimeout(() => setShowEnter(true), 800);
      return () => clearTimeout(t);
    }
  }, [isLoaded]);

  const handleEnter = () => {
    setInteracted(true);
    setStarted(true);
  };

  return (
    <AnimatePresence>
      {!isStarted && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070710]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.8, ease: [0.7, 0, 0.3, 1] }}
        >
          {/* Central glyph */}
          <motion.div
            className="relative mb-12"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {/* Outer ring */}
            <div className="w-24 h-24 rounded-full border border-[#c8a96e]/20 flex items-center justify-center">
              {/* Inner breathing circle */}
              <motion.div
                className="w-8 h-8 rounded-full bg-[#c8a96e]/40"
                animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </motion.div>

          {/* Title */}
          <motion.p
            className="text-[#f0ece4]/70 font-light tracking-[0.5em] text-xs uppercase mb-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1.5 }}
          >
            A gift for
          </motion.p>

          <motion.h1
            className="text-[#f5d48a]/90 font-extralight tracking-[0.6em] text-2xl md:text-3xl mb-16"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 1.5 }}
          >
            Kinjal
          </motion.h1>

          {/* Begin button */}
          <AnimatePresence>
            {showEnter && (
              <motion.button
                id="begin-experience-btn"
                onClick={handleEnter}
                className="group relative px-10 py-3 border border-[#c8a96e]/30 text-[#c8a96e]/70 text-xs tracking-[0.45em] uppercase font-light hover:border-[#c8a96e]/70 hover:text-[#c8a96e] transition-all duration-700 cursor-pointer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                whileHover={{ letterSpacing: "0.55em" }}
              >
                Begin
                {/* Hover line */}
                <span className="absolute bottom-0 left-0 w-0 h-px bg-[#c8a96e]/60 group-hover:w-full transition-all duration-700" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Loading indicator */}
          {!showEnter && (
            <motion.div
              className="flex gap-1.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="w-1 h-1 rounded-full bg-[#c8a96e]/40"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
