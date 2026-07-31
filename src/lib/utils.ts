// ─────────────────────────────────────────────────────────────
//  Utility functions for the Girlfriend's Day experience
// ─────────────────────────────────────────────────────────────

import * as THREE from "three";

// ── Math Helpers ───────────────────────────────────────────────

/** Linear interpolation */
export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

/** Clamp a value between min and max */
export const clamp = (v: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, v));

/** Map a value from one range to another */
export const mapRange = (
  v: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number => outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);

/** Smooth-step interpolation */
export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Random float in [min, max) */
export const randFloat = (min: number, max: number): number =>
  min + Math.random() * (max - min);

/** Random signed float in [-range, range) */
export const randSigned = (range: number): number =>
  (Math.random() * 2 - 1) * range;

/** Random integer in [min, max] (inclusive) */
export const randInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// ── THREE.js Helpers ───────────────────────────────────────────

/** Convert hex color string to THREE.Color */
export const hexToThree = (hex: string): THREE.Color => new THREE.Color(hex);

/**
 * Create a dummy object for instanced mesh matrix computation.
 * Reuse across calls to avoid GC pressure.
 */
export const _dummy = new THREE.Object3D();

/**
 * Set instanced mesh matrix for a given instance.
 */
export function setInstanceMatrix(
  mesh: THREE.InstancedMesh,
  index: number,
  position: THREE.Vector3Like,
  rotation: number,
  scale: THREE.Vector3Like
): void {
  _dummy.position.set(position.x, position.y, position.z);
  _dummy.rotation.set(0, rotation, 0);
  _dummy.scale.set(scale.x, scale.y, scale.z);
  _dummy.updateMatrix();
  mesh.setMatrixAt(index, _dummy.matrix);
}

// ── Easing ─────────────────────────────────────────────────────

/** Cubic ease-in-out */
export const easeInOut = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Expo ease-out */
export const easeOutExpo = (t: number): number =>
  t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

// ── CSS / DOM ──────────────────────────────────────────────────

/** Concatenate class names, filtering falsy values */
export const cn = (...classes: (string | undefined | false | null)[]): string =>
  classes.filter(Boolean).join(" ");
