"use client";

import { useEffect, useRef } from "react";

/**
 * Professional animated background using Canvas.
 * Subtle, performant, respects prefers-reduced-motion.
 */
export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let animationId: number;
    let time = 0;

    // Configuration
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      baseRadius: number;
      opacity: number;
      hue: number;
    }

    const particles: Particle[] = [];
    const PARTICLE_COUNT = 60;
    const CONNECTION_DISTANCE = 180;
    const MOUSE_INFLUENCE = 200;

    const brandHues = [18, 85, 35]; // terracotta, sage, gold (approx HSL)

    function resize() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;

      // Recreate particles on resize
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(createParticle());
      }
    }

    function createParticle(): Particle {
      const baseRadius = 1.5 + Math.random() * 2.5;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: baseRadius,
        baseRadius,
        opacity: 0.15 + Math.random() * 0.25,
        hue: brandHues[Math.floor(Math.random() * brandHues.length)],
      };
    }

    let mouseX = -9999;
    let mouseY = -9999;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", resize);

    function animate() {
      if (prefersReduced) return;

      time += 0.016;
      if (!context) return;

      context.clearRect(0, 0, width, height);

      // Update and draw particles
      for (const p of particles) {
        // Gentle drift
        p.x += p.vx + Math.sin(time + p.x * 0.001) * 0.15;
        p.y += p.vy + Math.cos(time + p.y * 0.001) * 0.15;

        // Boundary wrap
        if (p.x < -50) p.x = width + 50;
        if (p.x > width + 50) p.x = -50;
        if (p.y < -50) p.y = height + 50;
        if (p.y > height + 50) p.y = -50;

        // Mouse attraction/repulsion
        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.hypot(dx, dy);

        if (dist < MOUSE_INFLUENCE && dist > 0) {
          const force = (1 - dist / MOUSE_INFLUENCE) * 0.08;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        // Damping
        p.vx *= 0.995;
        p.vy *= 0.995;

        // Pulsing radius
        p.radius = p.baseRadius * (1 + Math.sin(time * 2 + p.x * 0.001) * 0.15);
      }

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.hypot(dx, dy);

          if (dist < CONNECTION_DISTANCE) {
            const opacity = (1 - dist / CONNECTION_DISTANCE) * 0.15;
            context.beginPath();
            context.moveTo(p1.x, p1.y);
            context.lineTo(p2.x, p2.y);
            context.strokeStyle = `rgba(196, 93, 62, ${opacity})`;
            context.lineWidth = 0.5;
            context.stroke();
          }
        }
      }

      // Draw particles
      for (const p of particles) {
        context.beginPath();
        context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        context.fillStyle = `hsla(${p.hue}, 55%, 45%, ${p.opacity})`;
        context.fill();
        context.shadowColor = `hsla(${p.hue}, 55%, 45%, 0.4)`;
        context.shadowBlur = 8;
        context.fill();
        context.shadowBlur = 0;
      }

      animationId = requestAnimationFrame(animate);
    }

    // Initial setup
    resize();
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", resize);
    };
  }, [prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none bg-warm-white dark:bg-[#1a1816]"
      aria-hidden="true"
    />
  );
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseRadius: number;
  opacity: number;
  hue: number;
}

const brandHues = [18, 85, 35];
const PARTICLE_COUNT = 60;
const CONNECTION_DISTANCE = 180;
const MOUSE_INFLUENCE = 200;

let width = 0;
let height = 0;
let animationId: number;
let time = 0;
let particles: Particle[] = [];
let mouseX = -9999;
let mouseY = -9999;
let prefersReduced = false;

function resize() {
  const canvas = document.querySelector('canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  // particles will be recreated by the component's effect
}

function createParticle(): Particle {
  const baseRadius = 1.5 + Math.random() * 2.5;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    radius: baseRadius,
    baseRadius,
    opacity: 0.15 + Math.random() * 0.25,
    hue: brandHues[Math.floor(Math.random() * brandHues.length)],
  };
}