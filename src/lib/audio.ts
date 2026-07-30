"use client";

import { Howl, Howler } from "howler";
import { useExperienceStore } from "@/store/experienceStore";

type SoundId =
  | "heartbeat"
  | "boot"
  | "glitch"
  | "found"
  | "click"
  | "hover"
  | "ambient";

const SOUND_URLS: Partial<Record<SoundId, string>> = {
  // Procedural / data-URI fallbacks are generated at runtime when files are missing
};

class AudioEngine {
  private sounds = new Map<SoundId, Howl>();
  private unlocked = false;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private ctx: AudioContext | null = null;

  private ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      this.ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.ensureContext();
    useExperienceStore.getState().unlockAudio();
  }

  setMuted(muted: boolean) {
    Howler.mute(muted);
  }

  /** Soft dual-thump heartbeat synthesized in Web Audio */
  playHeartbeat(volume = 0.35) {
    const ctx = this.ensureContext();
    if (!ctx || useExperienceStore.getState().isMuted) return;

    const now = ctx.currentTime;

    const thump = (t: number, freq: number, dur: number, vol: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 180;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol * volume, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    };

    thump(now, 85, 0.22, 0.9);
    thump(now + 0.18, 70, 0.28, 0.55);
  }

  startHeartbeatLoop(bpm = 72) {
    this.stopHeartbeatLoop();
    const ms = (60 / bpm) * 1000;
    this.playHeartbeat();
    this.heartbeatInterval = setInterval(() => this.playHeartbeat(), ms);
  }

  stopHeartbeatLoop() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  playBootBlip(pitch = 1) {
    const ctx = this.ensureContext();
    if (!ctx || useExperienceStore.getState().isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(180 * pitch, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playFoundChime() {
    const ctx = this.ensureContext();
    if (!ctx || useExperienceStore.getState().isMuted) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const t = now + i * 0.12;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  playGlitch() {
    const ctx = this.ensureContext();
    if (!ctx || useExperienceStore.getState().isMuted) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.18;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
    }
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    filter.type = "bandpass";
    filter.frequency.value = 1200;
    filter.Q.value = 0.6;
    gain.gain.value = 0.07;
    src.buffer = buffer;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  playClick() {
    const ctx = this.ensureContext();
    if (!ctx || useExperienceStore.getState().isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playHover() {
    const ctx = this.ensureContext();
    if (!ctx || useExperienceStore.getState().isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

export const audio = new AudioEngine();
