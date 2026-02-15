"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface Dot {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const dotsRef = useRef<Dot[]>([]);
  const animFrameRef = useRef<number>(0);
  const { resolvedTheme } = useTheme();

  const spacing = 28;
  const dotRadius = 1.2;
  const mouseRadius = 140;
  const spring = 0.03;
  const damping = 0.85;
  const repelForce = 8;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const buildGrid = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;

      const dots: Dot[] = [];
      const cols = Math.ceil(w / spacing) + 1;
      const rows = Math.ceil(h / spacing) + 1;
      const offsetX = (w - (cols - 1) * spacing) / 2;
      const offsetY = (h - (rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;
          dots.push({ homeX: x, homeY: y, x, y, vx: 0, vy: 0 });
        }
      }
      dotsRef.current = dots;
    };

    buildGrid();
    window.addEventListener("resize", buildGrid);

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseleave", onMouseLeave);

    const animate = () => {
      if (!ctx || !canvas) return;

      const isDark = resolvedTheme === "dark";
      const baseColor = isDark ? [140, 160, 255] : [37, 99, 235];
      const baseAlpha = isDark ? 0.35 : 0.22;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const mouse = mouseRef.current;
      const dots = dotsRef.current;

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];

        const dx = dot.x - mouse.x;
        const dy = dot.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouseRadius && dist > 0) {
          const force = ((mouseRadius - dist) / mouseRadius) * repelForce;
          dot.vx += (dx / dist) * force;
          dot.vy += (dy / dist) * force;
        }

        const sx = dot.homeX - dot.x;
        const sy = dot.homeY - dot.y;
        dot.vx += sx * spring;
        dot.vy += sy * spring;

        dot.vx *= damping;
        dot.vy *= damping;

        dot.x += dot.vx;
        dot.y += dot.vy;

        const displacement = Math.sqrt(sx * sx + sy * sy);
        const highlightFactor = Math.min(displacement / 40, 1);

        const alpha = baseAlpha + highlightFactor * 0.5;
        const radius = dotRadius + highlightFactor * 1.2;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${alpha})`;
        ctx.fill();
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", buildGrid);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
