"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { HER_NAME } from "@/lib/constants";
import { audio } from "@/lib/audio";

interface CrowdUIProps {
  visible: boolean;
  onContinue: () => void;
}

export function CrowdUI({ visible, onContinue }: CrowdUIProps) {
  const root = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const line1 = useRef<HTMLParagraphElement>(null);
  const line2 = useRef<HTMLParagraphElement>(null);
  const cta = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!visible || !root.current) return;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.fromTo(
      name.current,
      { opacity: 0, y: 28, filter: "blur(16px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.1 }
    )
      .fromTo(
        line1.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.9 },
        "-=0.4"
      )
      .fromTo(
        line2.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.9 },
        "-=0.55"
      )
      .fromTo(
        cta.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7 },
        "-=0.3"
      );

    return () => {
      tl.kill();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={root}
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-end pb-16 sm:pb-20"
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#030008] via-[#030008]/70 to-transparent" />

      <div className="relative z-10 flex max-w-lg flex-col items-center px-6 text-center">
        <h2
          ref={name}
          className="font-display text-4xl font-light tracking-wide text-white opacity-0 sm:text-5xl"
          style={{
            textShadow: "0 0 40px rgba(255,77,141,0.55)",
          }}
        >
          {HER_NAME}{" "}
          <span className="text-pink-400" aria-hidden>
            ♥
          </span>
        </h2>

        <p
          ref={line1}
          className="mt-5 font-display text-lg font-light leading-relaxed text-white/70 opacity-0 sm:text-xl"
        >
          In a world full of people…
        </p>
        <p
          ref={line2}
          className="mt-1 font-display text-lg font-light leading-relaxed text-pink-200/90 opacity-0 sm:text-xl"
        >
          my eyes always found you.
        </p>

        <button
          ref={cta}
          type="button"
          data-cursor="interactive"
          onMouseEnter={() => audio.playHover()}
          onClick={onContinue}
          className="pointer-events-auto mt-8 border border-pink-400/30 bg-pink-500/10 px-8 py-3 font-mono text-[11px] tracking-[0.35em] text-pink-100 opacity-0 backdrop-blur-md transition-colors hover:border-pink-400/60 hover:bg-pink-500/20"
        >
          FIND HER AGAIN
        </button>
      </div>
    </div>
  );
}
