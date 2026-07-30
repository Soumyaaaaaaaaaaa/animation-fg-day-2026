"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const glow = glowRef.current;
    const trail = trailRef.current;
    if (!cursor || !glow || !trail) return;

    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) {
      cursor.style.display = "none";
      glow.style.display = "none";
      trail.style.display = "none";
      return;
    }

    document.body.classList.add("custom-cursor");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const glowPos = { x: pos.x, y: pos.y };
    const trailPos = { x: pos.x, y: pos.y };

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      gsap.to(cursor, {
        x: pos.x,
        y: pos.y,
        duration: 0.12,
        ease: "power3.out",
        overwrite: "auto",
      });
      gsap.to(glowPos, {
        x: pos.x,
        y: pos.y,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto",
        onUpdate: () => {
          gsap.set(glow, { x: glowPos.x, y: glowPos.y });
        },
      });
      gsap.to(trailPos, {
        x: pos.x,
        y: pos.y,
        duration: 0.7,
        ease: "power1.out",
        overwrite: "auto",
        onUpdate: () => {
          gsap.set(trail, { x: trailPos.x, y: trailPos.y });
        },
      });
    };

    const onDown = () => {
      gsap.to(cursor, { scale: 0.65, duration: 0.15, ease: "power2.out" });
      gsap.to(glow, { scale: 1.35, opacity: 0.55, duration: 0.2 });
    };

    const onUp = () => {
      gsap.to(cursor, { scale: 1, duration: 0.35, ease: "elastic.out(1,0.4)" });
      gsap.to(glow, { scale: 1, opacity: 0.35, duration: 0.35 });
    };

    const onEnterInteractive = () => {
      gsap.to(cursor, {
        scale: 1.8,
        borderColor: "rgba(255,77,141,0.9)",
        backgroundColor: "rgba(255,77,141,0.15)",
        duration: 0.25,
      });
      gsap.to(glow, { scale: 1.8, opacity: 0.5, duration: 0.25 });
    };

    const onLeaveInteractive = () => {
      gsap.to(cursor, {
        scale: 1,
        borderColor: "rgba(255,143,184,0.85)",
        backgroundColor: "rgba(255,77,141,0.08)",
        duration: 0.25,
      });
      gsap.to(glow, { scale: 1, opacity: 0.35, duration: 0.25 });
    };

    const bindInteractive = () => {
      document.querySelectorAll("a, button, [data-cursor='interactive']").forEach((el) => {
        el.addEventListener("mouseenter", onEnterInteractive);
        el.addEventListener("mouseleave", onLeaveInteractive);
      });
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    bindInteractive();

    const observer = new MutationObserver(bindInteractive);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.body.classList.remove("custom-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div ref={trailRef} className="pointer-events-none fixed left-0 top-0 z-[9998] h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500/10 blur-xl" />
      <div
        ref={glowRef}
        className="pointer-events-none fixed left-0 top-0 z-[9998] h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35"
        style={{
          background:
            "radial-gradient(circle, rgba(255,77,141,0.45) 0%, transparent 70%)",
        }}
      />
      <div
        ref={cursorRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-pink-300/85 bg-pink-500/10 mix-blend-difference"
      />
    </>
  );
}
