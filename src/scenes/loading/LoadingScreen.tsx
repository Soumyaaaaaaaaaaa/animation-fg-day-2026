"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import { audio } from "@/lib/audio";
import { HER_NAME, LOADING_LINES } from "@/lib/constants";
import { useExperienceStore } from "@/store/experienceStore";
import { Fireflies } from "@/components/ui/Fireflies";

type Phase =
  | "idle"
  | "heartbeat"
  | "boot"
  | "search"
  | "counter"
  | "found"
  | "glitch"
  | "done";

const TARGET_POPULATION = 8_000_000_000;

function formatCount(n: number) {
  return Math.floor(n).toLocaleString("en-US");
}

export function LoadingScreen() {
  const setScene = useExperienceStore((s) => s.setScene);
  const rootRef = useRef<HTMLDivElement>(null);
  const heartRef = useRef<HTMLDivElement>(null);
  const heartGlowRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const counterRef = useRef<HTMLParagraphElement>(null);
  const foundRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const glitchRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [bootText, setBootText] = useState("");
  const [started, setStarted] = useState(false);
  const [burst, setBurst] = useState(false);
  const countObj = useRef({ value: 0 });
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const typeLine = useCallback((text: string, onComplete?: () => void) => {
    return new Promise<void>((resolve) => {
      let i = 0;
      setBootText("");
      const tick = () => {
        i += 1;
        setBootText(text.slice(0, i));
        if (i < text.length) {
          if (i % 3 === 0) audio.playBootBlip(0.85 + Math.random() * 0.3);
          window.setTimeout(tick, 28 + Math.random() * 22);
        } else {
          onComplete?.();
          resolve();
        }
      };
      tick();
    });
  }, []);

  const runSequence = useCallback(async () => {
    audio.unlock();
    setPhase("heartbeat");
    audio.startHeartbeatLoop(68);

    const heart = heartRef.current;
    const glow = heartGlowRef.current;
    if (heart && glow) {
      gsap.fromTo(
        heart,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.2, ease: "elastic.out(1,0.55)" }
      );
      gsap.to(heart, {
        scale: 1.12,
        duration: 0.28,
        ease: "power2.inOut",
        yoyo: true,
        repeat: -1,
        repeatDelay: 0.32,
      });
      gsap.to(glow, {
        scale: 1.6,
        opacity: 0.55,
        duration: 0.28,
        ease: "power2.inOut",
        yoyo: true,
        repeat: -1,
        repeatDelay: 0.32,
      });
    }

    await new Promise((r) => setTimeout(r, 2200));

    setPhase("boot");
    gsap.to(heart, { opacity: 0.25, scale: 0.85, duration: 0.8, ease: "power2.inOut" });
    gsap.to(glow, { opacity: 0.15, duration: 0.8 });

    for (let i = 0; i < LOADING_LINES.length; i++) {
      const line = LOADING_LINES[i];
      await typeLine(line);
      await new Promise((r) => setTimeout(r, i === LOADING_LINES.length - 1 ? 200 : 480));
    }

    setPhase("counter");
    setBootText("Scanning population index…");

    await new Promise<void>((resolve) => {
      countObj.current.value = 0;
      gsap.to(countObj.current, {
        value: TARGET_POPULATION,
        duration: 3.4,
        ease: "power3.in",
        onUpdate: () => {
          if (counterRef.current) {
            counterRef.current.textContent = formatCount(countObj.current.value);
          }
        },
        onComplete: resolve,
      });
    });

    audio.stopHeartbeatLoop();
    audio.playFoundChime();
    setBurst(true);
    setPhase("found");
    setBootText("");

    const found = foundRef.current;
    const name = nameRef.current;
    if (found && name) {
      gsap.fromTo(
        found,
        { opacity: 0, y: 24, filter: "blur(12px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.9, ease: "power3.out" }
      );
      await new Promise((r) => setTimeout(r, 700));
      gsap.fromTo(
        name,
        { opacity: 0, scale: 0.85, filter: "blur(16px)" },
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.1,
          ease: "power3.out",
        }
      );
      gsap.fromTo(
        name,
        { textShadow: "0 0 0px rgba(255,77,141,0)" },
        {
          textShadow:
            "0 0 40px rgba(255,77,141,0.85), 0 0 80px rgba(255,45,111,0.45)",
          duration: 1.2,
          ease: "power2.out",
        }
      );
    }

    await new Promise((r) => setTimeout(r, 2200));

    setPhase("glitch");
    audio.playGlitch();

    const glitch = glitchRef.current;
    const root = rootRef.current;
    if (glitch && root) {
      const tl = gsap.timeline();
      tlRef.current = tl;

      tl.set(glitch, { opacity: 1 })
        .to(glitch, {
          opacity: 1,
          duration: 0.06,
          repeat: 7,
          yoyo: true,
          ease: "steps(1)",
          onRepeat: () => {
            gsap.set(root, {
              x: (Math.random() - 0.5) * 18,
              y: (Math.random() - 0.5) * 10,
              filter: `hue-rotate(${Math.random() * 40}deg) contrast(${1 + Math.random()})`,
            });
            if (Math.random() > 0.5) audio.playGlitch();
          },
        })
        .to(root, {
          opacity: 0,
          scale: 1.04,
          filter: "blur(20px) brightness(1.4)",
          duration: 0.55,
          ease: "power2.in",
        })
        .add(() => {
          setPhase("done");
          setScene("crowd", "glitch");
        });
    } else {
      setScene("crowd", "glitch");
    }
  }, [setScene, typeLine]);

  const handleStart = () => {
    if (started) return;
    setStarted(true);
    void runSequence();
  };

  useEffect(() => {
    return () => {
      audio.stopHeartbeatLoop();
      tlRef.current?.kill();
    };
  }, []);

  useEffect(() => {
    const scan = scanRef.current;
    if (!scan) return;
    gsap.to(scan, {
      y: "100vh",
      duration: 2.8,
      ease: "none",
      repeat: -1,
    });
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#030008]"
      onClick={handleStart}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleStart();
      }}
      role="button"
      tabIndex={0}
      aria-label="Begin experience"
    >
      {/* Ambient aurora wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background: `
            radial-gradient(ellipse 60% 40% at 50% 30%, rgba(123,47,247,0.18), transparent 70%),
            radial-gradient(ellipse 50% 50% at 70% 70%, rgba(241,7,163,0.12), transparent 65%),
            radial-gradient(ellipse 40% 40% at 20% 80%, rgba(45,27,105,0.35), transparent 60%)
          `,
        }}
      />

      {started && <Fireflies count={56} burst={burst} />}

      {/* Scanline */}
      <div
        ref={scanRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-[-20%] z-10 h-[12%] w-full opacity-20"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(255,143,184,0.25), transparent)",
        }}
      />

      {/* CRT scanlines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 opacity-[0.04]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.35) 2px, rgba(0,0,0,0.35) 4px)",
        }}
      />

      <div
        ref={vignetteRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(3,0,8,0.85) 100%)",
        }}
      />

      {/* Heartbeat */}
      <div className="relative z-40 mb-10 flex flex-col items-center">
        <div
          ref={heartGlowRef}
          aria-hidden
          className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
          style={{
            background:
              "radial-gradient(circle, rgba(255,77,141,0.55) 0%, transparent 70%)",
          }}
        />
        <div
          ref={heartRef}
          className="relative text-5xl text-pink-400 opacity-0 sm:text-6xl"
          style={{
            filter: "drop-shadow(0 0 18px rgba(255,77,141,0.75))",
          }}
        >
          ♥
        </div>
      </div>

      {/* Boot / search text */}
      <div className="relative z-40 flex min-h-[8rem] w-full max-w-xl flex-col items-center px-6 text-center">
        {!started && (
          <p className="font-mono text-sm tracking-[0.35em] text-pink-200/50 animate-pulse">
            TAP TO BEGIN
          </p>
        )}

        {(phase === "boot" || phase === "search" || phase === "counter") && (
          <p
            ref={lineRef}
            className="font-mono text-sm leading-relaxed tracking-wide text-pink-100/80 sm:text-base"
          >
            <span className="text-pink-400/70">&gt;&nbsp;</span>
            {bootText}
            <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-[2px] bg-pink-400 animate-pulse" />
          </p>
        )}

        {phase === "counter" && (
          <p
            ref={counterRef}
            className="mt-6 font-mono text-3xl font-light tracking-tight text-white sm:text-5xl"
            style={{
              textShadow: "0 0 30px rgba(255,77,141,0.35)",
            }}
          >
            0
          </p>
        )}

        {phase === "found" || phase === "glitch" ? (
          <div ref={foundRef} className="flex flex-col items-center gap-4 opacity-0">
            <p className="font-mono text-xs tracking-[0.4em] text-emerald-300/90 sm:text-sm">
              ✓ PERSON FOUND
            </p>
            <h1
              ref={nameRef}
              className="font-display text-5xl font-light tracking-wide text-white opacity-0 sm:text-7xl"
            >
              {HER_NAME}{" "}
              <span className="text-pink-400" aria-hidden>
                ♥
              </span>
            </h1>
            <p className="mt-2 font-mono text-[10px] tracking-[0.3em] text-pink-200/40">
              MATCH CONFIDENCE — 100%
            </p>
          </div>
        ) : null}
      </div>

      {/* Glitch overlay layers */}
      <div
        ref={glitchRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-50 opacity-0"
      >
        <div
          className="absolute inset-0 mix-blend-screen"
          style={{
            background:
              "linear-gradient(90deg, rgba(255,0,80,0.15), transparent 40%, rgba(0,255,255,0.12))",
            transform: "translateX(-2%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            clipPath: "inset(35% 0 40% 0)",
            transform: "translateX(3%)",
            background: "rgba(255,77,141,0.08)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            clipPath: "inset(58% 0 20% 0)",
            transform: "translateX(-4%) skewX(-2deg)",
            background: "rgba(123,47,247,0.12)",
          }}
        />
      </div>
    </div>
  );
}
