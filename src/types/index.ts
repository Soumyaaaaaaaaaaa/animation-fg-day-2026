// ─────────────────────────────────────────────────────────────
//  Shared TypeScript types for the Girlfriend's Day experience
// ─────────────────────────────────────────────────────────────

import type * as THREE from "three";

// ── Scene Registry ─────────────────────────────────────────────
export type SceneId =
  | "crowd"
  | "eye"
  | "neurons"
  | "heart"
  | "flower"
  | "earth"
  | "solar"
  | "galaxy"
  | "universe"
  | "memories"
  | "timeline"
  | "letter";

export interface SceneConfig {
  id: SceneId;
  label: string;
  order: number;
  /** Background CSS color for the loading screen */
  bgColor: string;
}

// ── Performance Tiers ──────────────────────────────────────────
export type QualityTier = "high" | "medium" | "low";

export interface PerformanceProfile {
  tier: QualityTier;
  maxParticles: number;
  maxInstances: number;
  shadows: boolean;
  postProcessing: boolean;
  dpr: number;
}

// ── Camera ─────────────────────────────────────────────────────
export interface CameraKeyframe {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
  duration: number;
  ease?: string;
}

// ── Audio ──────────────────────────────────────────────────────
export type AudioTrackId =
  | "ambient_crowd"
  | "ambient_space"
  | "heartbeat"
  | "transition"
  | "ambient_neural"
  | "heartbeat_music"
  | "flower_piano"
  | "earth_ambient"
  | "space_drone"
  | "universe_orchestral"
  | "memories_piano"
  | "letter_intimate";

export interface AudioTrack {
  id: AudioTrackId;
  src: string;
  loop: boolean;
  volume: number;
}

// ── Typography ─────────────────────────────────────────────────
export interface TypographyLine {
  text: string;
  delay: number;
  duration: number;
  style?: "headline" | "body" | "name" | "whisper";
}

// ── Transition ─────────────────────────────────────────────────
export type TransitionType = "iris" | "fade" | "warp" | "dissolve" | "morph";

export interface TransitionConfig {
  type: TransitionType;
  duration: number;
  fromScene: SceneId;
  toScene: SceneId;
  ease?: string;
}

// ── Instance ───────────────────────────────────────────────────
export interface CrowdInstance {
  position: THREE.Vector3;
  rotation: number;
  scale: number;
  animOffset: number; // random time offset for breathing
  windPhase: number;  // random phase for wind sway
}

// ── Events ─────────────────────────────────────────────────────
export type ExperienceEvent =
  | { type: "SCENE_READY"; sceneId: SceneId }
  | { type: "SCENE_COMPLETE"; sceneId: SceneId }
  | { type: "TRANSITION_START"; config: TransitionConfig }
  | { type: "TRANSITION_END"; config: TransitionConfig }
  | { type: "AUDIO_PLAY"; trackId: AudioTrackId }
  | { type: "QUALITY_CHANGE"; tier: QualityTier };
