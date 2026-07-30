"use client";

import { useExperienceStore } from "@/store/experienceStore";
import { audio } from "@/lib/audio";
import { HiOutlineVolumeOff, HiOutlineVolumeUp } from "react-icons/hi";

export function MuteToggle() {
  const isMuted = useExperienceStore((s) => s.isMuted);
  const toggleMute = useExperienceStore((s) => s.toggleMute);

  return (
    <button
      type="button"
      data-cursor="interactive"
      aria-label={isMuted ? "Unmute" : "Mute"}
      onClick={() => {
        audio.unlock();
        toggleMute();
        audio.setMuted(!isMuted);
        if (isMuted) audio.playClick();
      }}
      className="fixed bottom-6 right-6 z-[9500] flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-pink-200/90 backdrop-blur-md transition-colors hover:border-pink-400/40 hover:bg-pink-500/10 hover:text-pink-100"
    >
      {isMuted ? (
        <HiOutlineVolumeOff className="h-5 w-5" />
      ) : (
        <HiOutlineVolumeUp className="h-5 w-5" />
      )}
    </button>
  );
}
