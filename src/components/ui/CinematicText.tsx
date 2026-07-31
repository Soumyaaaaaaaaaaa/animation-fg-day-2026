"use client";

// ─────────────────────────────────────────────────────────────
//  Cinematic Text — Premium animated typography overlay
//  Uses Framer Motion for HTML animation
// ─────────────────────────────────────────────────────────────

import { motion, AnimatePresence } from "framer-motion";
import type { TypographyLine } from "@/types";

interface CinematicTextProps {
  lines: TypographyLine[];
  visible: boolean;
}

const styleMap = {
  headline: "text-2xl md:text-3xl font-light tracking-[0.25em] text-[#f0ece4]/90",
  body:     "text-base md:text-lg font-light tracking-[0.18em] text-[#c8b99a]/80",
  name:     "text-4xl md:text-6xl font-extralight tracking-[0.4em] text-[#f5d48a]/95",
  whisper:  "text-sm md:text-base font-thin tracking-[0.3em] text-[#8a8070]/70 uppercase",
};

const LINE_VARIANTS = {
  hidden:  { opacity: 0, y: 12, filter: "blur(4px)" },
  visible: { opacity: 1, y: 0,  filter: "blur(0px)" },
  exit:    { opacity: 0, y: -8, filter: "blur(3px)" },
};

/**
 * Renders cinematic text overlays with premium fade-in animation.
 * Each line has independent timing controlled by delay.
 */
export function CinematicText({ lines, visible }: CinematicTextProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="pointer-events-none select-none"
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {lines.map((line, i) => (
            <motion.p
              key={`${line.text}-${i}`}
              className={`${styleMap[line.style ?? "body"]} block leading-relaxed`}
              variants={LINE_VARIANTS}
              transition={{
                delay:    line.delay,
                duration: line.duration,
                ease:     [0.25, 0.1, 0.25, 1],
              }}
            >
              {line.text}
            </motion.p>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Pre-defined line sets for Scenes ─────────────────────────

export const SCENE_1_LINES_A: TypographyLine[] = [
  {
    text: "Among billions of souls...",
    delay: 0,
    duration: 2.0,
    style: "headline",
  },
  {
    text: "...my heart recognized only one.",
    delay: 2.5,
    duration: 2.0,
    style: "body",
  },
];

export const SCENE_1_LINES_B: TypographyLine[] = [
  {
    text: "Kinjal.",
    delay: 0,
    duration: 2.5,
    style: "name",
  },
];

export const SCENE_2_LINES: TypographyLine[] = [
  {
    text: "There you are.",
    delay: 0,
    duration: 3.0,
    style: "headline",
  },
];

export const SCENE_4_LINES: TypographyLine[] = [
  {
    text: "Some hearts don't meet by accident.",
    delay: 0,
    duration: 3.0,
    style: "headline",
  },
];

export const SCENE_9_LINES_A: TypographyLine[] = [
  {
    text: "Among billions of stars...",
    delay: 0,
    duration: 2.5,
    style: "headline",
  },
];

export const SCENE_9_LINES_B: TypographyLine[] = [
  {
    text: "...I still found you.",
    delay: 0,
    duration: 2.5,
    style: "headline",
  },
];
