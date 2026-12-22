import React, { useEffect, useRef } from 'react';

interface Ember {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

export function AmbientEmbersCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    const COUNT = 48;
    const embers: Ember[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      embers.length = 0;
      for (let i = 0; i < COUNT; i++) {
        embers.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.9 + 0.7,
          vy: Math.random() * 22 + 8,
          vx: (Math.random() - 0.5) * 10,
          alpha: Math.random() * 0.45 + 0.12,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    resize();
    seed();
    window.addEventListener('resize', resize);

    let lastTime = performance.now();
    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        if (!prefersReduced) {
          e.y -= e.vy * dt;
          e.x += Math.sin(now * 0.0009 + e.phase) * 9 * dt + e.vx * dt * 0.2;
          if (e.y < -12) {
            e.y = height + 12;
            e.x = Math.random() * width;
          }
          if (e.x < -12) e.x = width + 12;
          if (e.x > width + 12) e.x = -12;
        }
        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.002 + e.phase);
        ctx.fillStyle = `rgba(244, 214, 135, ${(e.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}

interface ConfettiPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  vx: number;
  rot: number;
  vrot: number;
  color: string;
}

export function ConfettiBurst({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);
    const palette = ['#f2cf78', '#d5a542', '#9e2228', '#2a65a1', '#f1e5cd'];
    const pieces: ConfettiPiece[] = Array.from({ length: 120 }, () => ({
      x: Math.random() * width,
      y: -Math.random() * height * 0.6,
      w: Math.random() * 8 + 5,
      h: Math.random() * 12 + 6,
      vy: Math.random() * 160 + 110,
      vx: (Math.random() - 0.5) * 90,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 6,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    let rafId = 0;
    let last = performance.now();
    const stopAt = last + 4600;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      const fade = now > stopAt - 900 ? Math.max(0, (stopAt - now) / 900) : 1;

      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (now < stopAt) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    />
  );
}
