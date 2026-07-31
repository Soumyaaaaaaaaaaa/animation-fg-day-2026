// ─────────────────────────────────────────────────────────────
//  Global constants for the Girlfriend's Day experience
// ─────────────────────────────────────────────────────────────

import type { SceneConfig, PerformanceProfile } from "@/types";

// ── Scene Registry ─────────────────────────────────────────────
export const SCENES: SceneConfig[] = [
  { id: "crowd",    label: "The Crowd",    order: 0,  bgColor: "#070710" },
  { id: "eye",      label: "The Eye",      order: 1,  bgColor: "#0a0a14" },
  { id: "neurons",  label: "The Mind",     order: 2,  bgColor: "#060a12" },
  { id: "heart",    label: "The Heart",    order: 3,  bgColor: "#120610" },
  { id: "flower",   label: "The Bloom",    order: 4,  bgColor: "#0a0c06" },
  { id: "earth",    label: "The Earth",    order: 5,  bgColor: "#040810" },
  { id: "solar",    label: "The System",   order: 6,  bgColor: "#060608" },
  { id: "galaxy",   label: "The Galaxy",   order: 7,  bgColor: "#050508" },
  { id: "universe", label: "The Universe", order: 8,  bgColor: "#030306" },
  { id: "memories", label: "Memories",     order: 9,  bgColor: "#0a0a10" },
  { id: "timeline", label: "Our Story",    order: 10, bgColor: "#080810" },
  { id: "letter",   label: "The Letter",   order: 11, bgColor: "#0c0a08" },
];

// ── Performance Profiles ───────────────────────────────────────
export const PERFORMANCE_PROFILES: Record<string, PerformanceProfile> = {
  high: {
    tier: "high",
    maxParticles: 10_000,
    maxInstances: 5_000,
    shadows: true,
    postProcessing: true,
    dpr: 2,
  },
  medium: {
    tier: "medium",
    maxParticles: 4_000,
    maxInstances: 2_000,
    shadows: false,
    postProcessing: true,
    dpr: 1.5,
  },
  low: {
    tier: "low",
    maxParticles: 1_500,
    maxInstances: 800,
    shadows: false,
    postProcessing: false,
    dpr: 1,
  },
};

// ── Crowd Scene Timing (seconds) ───────────────────────────────
export const CROWD_TIMING = {
  /** Camera begins dolly forward */
  DOLLY_START: 2.5,
  /** Main character first visible */
  CHARACTER_REVEAL: 12,
  /** Character notices viewer, starts turning */
  CHARACTER_TURN: 18,
  /** Camera close-up begins */
  CLOSE_UP_START: 22,
  /** Iris fill complete, transition ready */
  IRIS_FILL: 27,
  /** Total scene duration */
  TOTAL: 30,
} as const;

// ── Eye Scene Timing (seconds) ─────────────────────────────────
export const EYE_TIMING = {
  /** Normal biological blink */
  BLINK_1: 5.0,
  /** Transformation blink begins */
  BLINK_2: 12.0,
  /** Time taken for the blink 2 to fully open */
  BLINK_2_DURATION: 0.8,
  /** Transformation begins (iris to neural) */
  TRANSFORM_START: 12.8,
  /** Transformation completes */
  TRANSFORM_END: 22.0,
  /** Pupil starts dilating infinitely */
  PUPIL_DILATE_START: 22.0,
  /** Pupil covers screen, transition ready */
  PUPIL_DILATE_END: 28.0,
  /** Total scene duration */
  TOTAL: 30.0,
} as const;

// ── Neural Scene Timing (seconds) ──────────────────────────────
export const NEURAL_TIMING = {
  /** Camera drift phase */
  DRIFT_START: 0,
  DRIFT_END: 15.0,
  /** Impulses start synchronizing */
  SYNC_START: 15.0,
  /** Impulses fully rhythmic */
  SYNC_END: 20.0,
  /** Morph to light/heart begins */
  MORPH_START: 20.0,
  MORPH_END: 25.0,
  /** Total scene duration */
  TOTAL: 25.0,
} as const;

// ── Heart Scene Timing (seconds) ───────────────────────────────
export const HEART_TIMING = {
  /** Heart fade-in */
  APPEAR_START: 0,
  APPEAR_END: 3.0,
  /** Heartbeat loop active */
  BEAT_START: 3.0,
  /** Text appears */
  TEXT_IN: 5.0,
  TEXT_OUT: 12.0,
  /** Roots of light begin growing */
  ROOTS_START: 14.0,
  /** Transition to flower */
  TRANSITION: 18.0,
  TOTAL: 20.0,
} as const;

// ── Flower Scene Timing (seconds) ──────────────────────────────
export const FLOWER_TIMING = {
  /** Stem grows */
  STEM_START: 0,
  STEM_END: 3.0,
  /** Petals bloom one by one */
  BLOOM_START: 3.0,
  BLOOM_END: 15.0,
  /** Full bloom hold */
  HOLD_START: 15.0,
  HOLD_END: 18.0,
  /** Center dissolves into Earth */
  DISSOLVE_START: 18.0,
  DISSOLVE_END: 22.0,
  TOTAL: 22.0,
} as const;

// ── Earth Scene Timing (seconds) ───────────────────────────────
export const EARTH_TIMING = {
  /** Earth appears from flower center */
  APPEAR_START: 0,
  APPEAR_END: 3.0,
  /** Full Earth rotation */
  ROTATE_START: 3.0,
  ROTATE_END: 12.0,
  /** Camera pulls back */
  PULLBACK_START: 12.0,
  PULLBACK_END: 18.0,
  TOTAL: 18.0,
} as const;

// ── Space Timing (Solar, Galaxy, Universe — seconds) ───────────
export const SPACE_TIMING = {
  /** Solar system reveal */
  SOLAR_START: 0,
  SOLAR_END: 15.0,
  SOLAR_TOTAL: 15.0,
  /** Galaxy reveal */
  GALAXY_START: 0,
  GALAXY_END: 15.0,
  GALAXY_TOTAL: 15.0,
  /** Universe reveal */
  UNIVERSE_START: 0,
  UNIVERSE_TEXT_1_IN: 5.0,
  UNIVERSE_TEXT_1_OUT: 9.0,
  UNIVERSE_TEXT_2_IN: 11.0,
  UNIVERSE_TEXT_2_OUT: 15.0,
  UNIVERSE_FADE: 17.0,
  UNIVERSE_TOTAL: 20.0,
} as const;

// ── Memories / Timeline Timing (seconds) ───────────────────────
export const MEMORIES_TIMING = {
  /** Cards fade in */
  APPEAR_START: 0,
  APPEAR_END: 4.0,
  /** Float phase */
  FLOAT_DURATION: 15.0,
  /** Align into timeline */
  ALIGN_START: 19.0,
  ALIGN_END: 23.0,
  TOTAL: 25.0,
} as const;

export const TIMELINE_TIMING = {
  /** Timeline scroll */
  SCROLL_DURATION: 20.0,
  /** Fade out */
  FADE_START: 18.0,
  FADE_END: 20.0,
  TOTAL: 20.0,
} as const;

// ── Letter Timing (seconds) ────────────────────────────────────
export const LETTER_TIMING = {
  /** Paper appears */
  PAPER_IN: 0,
  PAPER_READY: 2.0,
  /** Text begins writing */
  WRITE_START: 3.0,
  /** Total (no auto-advance — user reads at own pace) */
  TOTAL: 60.0,
} as const;

// ── Typography Timing (seconds) ────────────────────────────────
export const TEXT_TIMING = {
  LINE_1_IN:  3.5,
  LINE_1_OUT: 10,
  LINE_2_IN:  11,
  LINE_2_OUT: 16,
  NAME_IN:    19,
  NAME_OUT:   26,
} as const;

// ── Color Palette ──────────────────────────────────────────────
export const COLORS = {
  // Deep space background
  BG_DEEP:        "#070710",
  // Crowd silhouette
  CROWD_BASE:     "#1a1a2e",
  CROWD_MID:      "#16213e",
  // Main character glow
  GLOW_WARM:      "#f5d48a",
  GLOW_WHITE:     "#fff8ea",
  // Dust particles
  DUST_COLOR:     "#4a4a6a",
  // UI
  TEXT_PRIMARY:   "#f0ece4",
  TEXT_DIM:       "#8a8070",
  ACCENT:         "#c8a96e",

  // Neural scene
  NEURAL_BG:      "#060a12",
  NEURAL_SOMA:    "#3388ff",
  NEURAL_IMPULSE: "#66ccff",
  NEURAL_GLOW:    "#4499ff",
  NEURAL_FOG:     "#0a1428",

  // Heart scene
  HEART_CORE:     "#ff4466",
  HEART_GLOW:     "#ff6688",
  HEART_WARM:     "#ff8899",
  HEART_PULSE:    "#ffaacc",

  // Flower scene
  FLOWER_PETAL:   "#ff88aa",
  FLOWER_CENTER:  "#ffcc44",
  FLOWER_STEM:    "#44aa66",
  FLOWER_POLLEN:  "#ffdd88",

  // Earth scene
  EARTH_OCEAN:    "#1144aa",
  EARTH_LAND:     "#338844",
  EARTH_ATMO:     "#6699ff",
  EARTH_CLOUD:    "#ffffff",

  // Space
  STAR_WHITE:     "#eeeeff",
  NEBULA_PINK:    "#cc44aa",
  NEBULA_BLUE:    "#4466cc",
  GALAXY_CORE:    "#ffcc88",
} as const;

// ── Crowd Layout ───────────────────────────────────────────────
export const CROWD_CONFIG = {
  ROWS: 40,
  COLS: 60,
  SPREAD_X: 1.4,
  SPREAD_Z: 1.8,
  HEIGHT_VARIANCE: 0.15,
  JITTER: 0.35,
  /** World-space position of main character */
  CHARACTER_POSITION: [0, 0, -8] as [number, number, number],
  /** Camera initial position */
  CAMERA_START: [0, 4.5, 18] as [number, number, number],
  /** Camera end position (just before iris) */
  CAMERA_END: [0, 1.8, -6] as [number, number, number],
  FIGURE_HEIGHT: 1.75,
} as const;

// ── Love Letter Text ──────────────────────────────────────────
export const LOVE_LETTER_TEXT = `My dearest Kinjal,

Some stories begin with a glance. Ours began with a feeling I couldn't name — a warmth that appeared quietly and never left.

I don't know how to measure what you mean to me. Not in days or distances, not in words or gestures. You exist in the spaces between my thoughts, in the first breath of every morning, in the quiet at the end of every day.

You taught me that love is not loud. It's the way you remember the small things. The way you laugh when you think no one is watching. The way you make silence feel like home.

I built this for you — not because a screen can hold what I feel, but because I wanted you to see, even for a moment, the universe I see when I look at you.

Every star. Every heartbeat. Every neuron firing in recognition.

It was always you.

Happy Girlfriend's Day.

With all my love,
Yours.`;

// ── Memory Items (placeholder — replace with real ones) ────────
export interface MemoryItem {
  id: string;
  type: "photo" | "video" | "note";
  src: string;
  caption: string;
  date: string;
}

export const MEMORY_ITEMS: MemoryItem[] = [
  { id: "m1", type: "photo", src: "/memories/first-chat.jpg",     caption: "Our first conversation",    date: "2024-01-15" },
  { id: "m2", type: "photo", src: "/memories/first-meeting.jpg",  caption: "The first time we met",     date: "2024-03-22" },
  { id: "m3", type: "note",  src: "",                              caption: "You make me brave",         date: "2024-05-10" },
  { id: "m4", type: "photo", src: "/memories/sunset.jpg",         caption: "That sunset we watched",    date: "2024-07-04" },
  { id: "m5", type: "photo", src: "/memories/adventure.jpg",      caption: "Our first adventure",       date: "2024-09-18" },
  { id: "m6", type: "note",  src: "",                              caption: "I knew it was you",         date: "2024-11-25" },
  { id: "m7", type: "photo", src: "/memories/birthday.jpg",       caption: "Your birthday",             date: "2025-02-14" },
  { id: "m8", type: "photo", src: "/memories/together.jpg",       caption: "Just us",                   date: "2025-06-01" },
  { id: "m9", type: "note",  src: "",                              caption: "Every day with you is a gift", date: "2026-08-01" },
];

// ── Timeline Milestones ────────────────────────────────────────
export interface TimelineMilestone {
  id: string;
  date: string;
  title: string;
  description: string;
  icon: "chat" | "heart" | "star" | "gift" | "camera";
}

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  { id: "t1", date: "2024-01-15", title: "First Conversation",  description: "The message that started everything.",   icon: "chat" },
  { id: "t2", date: "2024-03-22", title: "First Meeting",       description: "When the world stopped for a moment.",   icon: "heart" },
  { id: "t3", date: "2024-07-04", title: "First Adventure",     description: "Our first trip together.",               icon: "star" },
  { id: "t4", date: "2025-02-14", title: "Valentine's Day",     description: "A day I'll never forget.",               icon: "heart" },
  { id: "t5", date: "2025-06-01", title: "Our Anniversary",     description: "One year of magic.",                     icon: "gift" },
  { id: "t6", date: "2026-08-01", title: "Girlfriend's Day",    description: "Today. This moment. For you.",           icon: "gift" },
];
