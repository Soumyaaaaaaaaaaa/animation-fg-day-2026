// ─────────────────────────────────────────────────────────────
//  Audio Store — spatial audio and ambient sound management
// ─────────────────────────────────────────────────────────────

import { create } from "zustand";
import type { AudioTrackId } from "@/types";

interface AudioState {
  isEnabled: boolean;
  masterVolume: number;
  activeTracks: Set<AudioTrackId>;
  /** Actual Howl/Audio instances keyed by track ID */
  // NOTE: Populated at runtime by AudioManager component

  setEnabled: (v: boolean) => void;
  setMasterVolume: (v: number) => void;
  addActiveTrack: (id: AudioTrackId) => void;
  removeActiveTrack: (id: AudioTrackId) => void;
  toggleEnabled: () => void;
}

export const useAudioStore = create<AudioState>()((set) => ({
  isEnabled: false, // opt-in after user interaction
  masterVolume: 0.7,
  activeTracks: new Set(),

  setEnabled: (v) => set({ isEnabled: v }),
  toggleEnabled: () => set((s) => ({ isEnabled: !s.isEnabled })),
  setMasterVolume: (v) => set({ masterVolume: v }),

  addActiveTrack: (id) =>
    set((s) => {
      const next = new Set(s.activeTracks);
      next.add(id);
      return { activeTracks: next };
    }),

  removeActiveTrack: (id) =>
    set((s) => {
      const next = new Set(s.activeTracks);
      next.delete(id);
      return { activeTracks: next };
    }),
}));
