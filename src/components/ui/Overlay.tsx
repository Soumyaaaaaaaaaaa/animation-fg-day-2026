"use client";

// ─────────────────────────────────────────────────────────────
//  Overlay — HTML overlay root that sits above the 3D canvas
//  Contains all typography, UI controls, and cinematic text
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CinematicText,
  SCENE_1_LINES_A,
  SCENE_1_LINES_B,
  SCENE_2_LINES,
  SCENE_4_LINES,
  SCENE_9_LINES_A,
  SCENE_9_LINES_B,
} from "./CinematicText";
import { useSceneStore } from "@/stores/useSceneStore";
import { TEXT_TIMING, EYE_TIMING, HEART_TIMING, SPACE_TIMING, LOVE_LETTER_TEXT } from "@/lib/constants";

export function Overlay() {
  const isStarted = useSceneStore((s) => s.isStarted);
  const sceneProgress = useSceneStore((s) => s.sceneProgress);
  const activeScene = useSceneStore((s) => s.activeScene);

  const [showLinesA, setShowLinesA] = useState(false);
  const [showLinesB, setShowLinesB] = useState(false);
  const [showLinesEye, setShowLinesEye] = useState(false);
  const [showLinesHeart, setShowLinesHeart] = useState(false);
  const [showLinesUniA, setShowLinesUniA] = useState(false);
  const [showLinesUniB, setShowLinesUniB] = useState(false);

  // Drive text timing without triggering per-frame state cascades
  useEffect(() => {
    if (!isStarted) return;

    let start: number | null = null;
    let raf: number;

    const tick = (ts: number) => {
      if (!start) start = ts;
      const e = (ts - start) / 1000;

      const lineA = activeScene === "crowd" && e >= TEXT_TIMING.LINE_1_IN && e < TEXT_TIMING.LINE_2_OUT;
      const lineB = activeScene === "crowd" && e >= TEXT_TIMING.NAME_IN && e < TEXT_TIMING.NAME_OUT;
      const lineEye = activeScene === "eye" && e >= EYE_TIMING.BLINK_1 + 1.0 && e < EYE_TIMING.TRANSFORM_START;
      const lineHeart = activeScene === "heart" && e >= HEART_TIMING.TEXT_IN && e < HEART_TIMING.TEXT_OUT;
      const lineUniA = activeScene === "universe" && e >= SPACE_TIMING.UNIVERSE_TEXT_1_IN && e < SPACE_TIMING.UNIVERSE_TEXT_1_OUT;
      const lineUniB = activeScene === "universe" && e >= SPACE_TIMING.UNIVERSE_TEXT_2_IN && e < SPACE_TIMING.UNIVERSE_TEXT_2_OUT;

      setShowLinesA((prev) => (prev !== lineA ? lineA : prev));
      setShowLinesB((prev) => (prev !== lineB ? lineB : prev));
      setShowLinesEye((prev) => (prev !== lineEye ? lineEye : prev));
      setShowLinesHeart((prev) => (prev !== lineHeart ? lineHeart : prev));
      setShowLinesUniA((prev) => (prev !== lineUniA ? lineUniA : prev));
      setShowLinesUniB((prev) => (prev !== lineUniB ? lineUniB : prev));

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isStarted, activeScene]);

  return (
    <div
      id="overlay"
      className="fixed inset-0 z-10 pointer-events-none"
      aria-hidden="true"
    >
      {/* Typography — bottom center, cinematic positioning */}
      <div className="absolute bottom-[12%] left-0 right-0 flex flex-col items-center gap-2 px-8 text-center">
        <CinematicText lines={SCENE_1_LINES_A} visible={showLinesA} />
      </div>

      <div className="absolute bottom-[10%] left-0 right-0 flex flex-col items-center gap-2 px-8 text-center">
        <CinematicText lines={SCENE_1_LINES_B} visible={showLinesB} />
      </div>

      <div className="absolute bottom-[12%] left-0 right-0 flex flex-col items-center gap-2 px-8 text-center">
        <CinematicText lines={SCENE_2_LINES} visible={showLinesEye} />
      </div>

      <div className="absolute bottom-[12%] left-0 right-0 flex flex-col items-center gap-2 px-8 text-center">
        <CinematicText lines={SCENE_4_LINES} visible={showLinesHeart} />
      </div>

      <div className="absolute bottom-[12%] left-0 right-0 flex flex-col items-center gap-2 px-8 text-center">
        <CinematicText lines={SCENE_9_LINES_A} visible={showLinesUniA} />
      </div>

      <div className="absolute bottom-[12%] left-0 right-0 flex flex-col items-center gap-2 px-8 text-center">
        <CinematicText lines={SCENE_9_LINES_B} visible={showLinesUniB} />
      </div>

      {/* Love Letter Overlay Text (Scene 12) */}
      <AnimatePresence>
        {activeScene === "letter" && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center p-6 md:p-12 pointer-events-auto overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2.0, delay: 1.0 }}
          >
            <div className="max-w-2xl bg-[#fbf9f4]/95 text-[#2c2621] p-8 md:p-12 rounded-lg shadow-2xl backdrop-blur-sm border border-[#e5dccb]">
              <p className="font-serif whitespace-pre-wrap leading-relaxed text-base md:text-lg tracking-wide text-[#3a322b]">
                {LOVE_LETTER_TEXT}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scene progress — ultra-subtle bottom line */}
      <AnimatePresence>
        {isStarted && activeScene !== "letter" && (
          <motion.div
            className="absolute bottom-0 left-0 h-px bg-[#c8a96e]/20"
            style={{ width: `${sceneProgress * 100}%` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
