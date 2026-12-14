"use client";

import { useEffect, useRef } from "react";

export function HeroDotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId = 0;
    const pointer = { x: -9999, y: -9999 };

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      if (!canvas || !ctx) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const spacing = 22;
      for (let x = 12; x < width; x += spacing) {
        for (let y = 12; y < height; y += spacing) {
          // Fade toward left and bottom as specified in DESIGN.md
          const horizontalFade = Math.pow(x / width, 0.75);
          const verticalFade = Math.pow(1 - y / height, 0.85);
          const baseAlpha = Math.max(0.03, horizontalFade * verticalFade * 0.45);

          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const influence =
            !prefersReducedMotion && dist < 140 ? (1 - dist / 140) * 0.65 : 0;

          const radius = 1.1 + influence * 1.4;
          const alpha = Math.min(0.9, baseAlpha + influence * 0.55);

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle =
            influence > 0.15
              ? `rgba(34, 197, 94, ${alpha.toFixed(3)})`
              : `rgba(161, 161, 170, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    }

    function loop() {
      draw();
      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(loop);
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    }

    function onPointerLeave() {
      pointer.x = -9999;
      pointer.y = -9999;
    }

    resize();
    draw();
    if (!prefersReducedMotion) {
      animationFrameId = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    }
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
