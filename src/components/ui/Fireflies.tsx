"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  life: number;
  maxLife: number;
  hue: number;
}

interface FirefliesProps {
  count?: number;
  burst?: boolean;
}

export function Fireflies({ count = 48, burst = false }: FirefliesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef(burst);

  useEffect(() => {
    burstRef.current = burst;
  }, [burst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    const particles: Particle[] = [];

    const resize = () => {
      w = canvas.width = window.innerWidth * Math.min(devicePixelRatio, 2);
      h = canvas.height = window.innerHeight * Math.min(devicePixelRatio, 2);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };

    const spawn = (forceBurst = false) => {
      const cx = w / 2;
      const cy = h / 2;
      const angle = Math.random() * Math.PI * 2;
      const speed = forceBurst ? 1.5 + Math.random() * 4 : 0.15 + Math.random() * 0.45;
      particles.push({
        x: forceBurst ? cx : Math.random() * w,
        y: forceBurst ? cy : Math.random() * h,
        r: forceBurst ? 1.5 + Math.random() * 3 : 0.6 + Math.random() * 1.8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        a: 0.15 + Math.random() * 0.55,
        life: 0,
        maxLife: forceBurst ? 60 + Math.random() * 40 : 200 + Math.random() * 300,
        hue: 320 + Math.random() * 40,
      });
    };

    resize();
    for (let i = 0; i < count; i++) spawn();

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      if (burstRef.current && particles.length < count + 80) {
        for (let i = 0; i < 6; i++) spawn(true);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.99;
        p.vy *= 0.99;

        const fade =
          p.life < 20
            ? p.life / 20
            : p.life > p.maxLife - 40
              ? (p.maxLife - p.life) / 40
              : 1;

        const pulse = 0.6 + Math.sin(p.life * 0.08 + p.x) * 0.4;

        ctx.beginPath();
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
        g.addColorStop(0, `hsla(${p.hue}, 90%, 70%, ${p.a * fade * pulse})`);
        g.addColorStop(0.4, `hsla(${p.hue}, 90%, 55%, ${p.a * fade * 0.35})`);
        g.addColorStop(1, `hsla(${p.hue}, 90%, 50%, 0)`);
        ctx.fillStyle = g;
        ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2);
        ctx.fill();

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          spawn(false);
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    const fadeIn = gsap.fromTo(
      canvas,
      { opacity: 0 },
      { opacity: 1, duration: 1.5, ease: "power2.out" }
    );

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      fadeIn.kill();
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[5]"
    />
  );
}
