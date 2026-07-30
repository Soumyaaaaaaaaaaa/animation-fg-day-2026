"use client";

/**
 * Temporary handoff surface after loading.
 * Scene 1 (The Crowd) replaces this once polished.
 */
export function CrowdPlaceholder() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#030008]">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background: `
            radial-gradient(ellipse 50% 40% at 50% 40%, rgba(255,77,141,0.15), transparent 70%),
            radial-gradient(ellipse 40% 50% at 30% 70%, rgba(123,47,247,0.12), transparent 65%)
          `,
        }}
      />
      <p className="relative z-10 font-mono text-xs tracking-[0.4em] text-pink-300/50">
        SCENE 01 — THE CROWD
      </p>
      <p className="relative z-10 mt-4 max-w-md px-6 text-center font-display text-2xl font-light text-white/80 sm:text-3xl">
        Preparing the world where everyone is grey…
      </p>
      <p className="relative z-10 mt-6 font-mono text-[10px] tracking-[0.25em] text-white/30">
        NEXT: WebGL silhouettes · depth of field · Kinjal spotlight
      </p>
    </div>
  );
}
