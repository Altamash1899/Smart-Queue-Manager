"use client";

import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface TicketSceneProps {
  className?: string;
}

/**
 * A floating 3D booking ticket with gentle rotation and cursor parallax.
 * Respects prefers-reduced-motion and falls back gracefully.
 */
function TicketSceneInner() {
  const prefersReduced = typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const groupRef = useRef<THREE.Group>(null);
  const pointer = { x: 0, y: 0 };

  // Track pointer for parallax
  useEffect(() => {
    if (prefersReduced) return;
    const onMove = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [prefersReduced]);

  // Gentle auto-rotation + pointer parallax
  useFrame((state) => {
    if (!groupRef.current) return;
    const { clock } = state;
    const t = clock.getElapsedTime();

    if (!prefersReduced) {
      groupRef.current.rotation.y = t * 0.15 + pointer.x * 0.25;
      groupRef.current.rotation.x = pointer.y * 0.15 - 0.1;
    } else {
      // Reduced motion: just a very slow idle rotation
      groupRef.current.rotation.y = t * 0.05;
    }
  });

  // Ticket geometry: a thin rounded rectangle (ticket shape)
  const ticketGeometry = new THREE.BoxGeometry(2.4, 1.2, 0.12, 12, 6, 1);
  // Slight bevel via normal smoothing
  ticketGeometry.translate(0, 0, 0);

  // Stub (the tear-off part)
  const stubGeometry = new THREE.BoxGeometry(0.6, 1.2, 0.14);
  stubGeometry.translate(1.5, 0, 0);

  // Materials
  const ticketMaterial = new THREE.MeshStandardMaterial({
    color: 0xc45d3e, // terracotta
    roughness: 0.65,
    metalness: 0.05,
  });

  const stubMaterial = new THREE.MeshStandardMaterial({
    color: 0xfaf6f0, // warm white
    roughness: 0.7,
    metalness: 0,
  });

  const perforationMaterial = new THREE.MeshBasicMaterial({
    color: 0xfaf6f0,
    transparent: true,
    opacity: 0.9,
  });

  // Perforation dots (two small cylinders)
  const perfGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.2, 12);
  perfGeometry.translate(0, 0, 0);

  return (
    <group ref={groupRef}>
      {/* Main ticket body */}
      <mesh geometry={ticketGeometry} material={ticketMaterial} castShadow receiveShadow />

      {/* Stub (tear-off) */}
      <mesh geometry={stubGeometry} material={stubMaterial} castShadow receiveShadow />

      {/* Perforation line between ticket and stub */}
      <mesh
        geometry={perfGeometry}
        material={perforationMaterial}
        position={[1.2, 0, 0.08]}
        scale={[1, 1, 1]}
      />
      <mesh
        geometry={perfGeometry}
        material={perforationMaterial}
        position={[1.2, 0.45, 0.08]}
        scale={[1, 1, 1]}
      />
      <mesh
        geometry={perfGeometry}
        material={perforationMaterial}
        position={[1.2, -0.45, 0.08]}
        scale={[1, 1, 1]}
      />

      {/* Subtle checkmark indicator on ticket face (as thin geometry) */}
      <group position={[-0.4, 0, 0.08]}>
        <mesh
          geometry={new THREE.BoxGeometry(0.06, 0.35, 0.02)}
          material={new THREE.MeshBasicMaterial({ color: 0xfaf6f0 })}
          rotation={new THREE.Euler(0, 0, -0.6)}
          position={[-0.05, 0.05, 0]}
        />
        <mesh
          geometry={new THREE.BoxGeometry(0.06, 0.55, 0.02)}
          material={new THREE.MeshBasicMaterial({ color: 0xfaf6f0 })}
          rotation={new THREE.Euler(0, 0, 0.5)}
          position={[0.15, -0.15, 0]}
        />
      </group>
    </group>
  );
}

/**
 * Wrapper that sets up the Canvas with lights, camera, and responsive sizing.
 * Uses frameloop="always" for performance - only re-renders on interaction.
 */
export function TicketScene() {
  const prefersReduced = typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [mounted, setMounted] = useState(false);
  const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR fallback / reduced-motion static fallback
  if (!mounted || prefersReduced) {
    return (
      <div
        className="aspect-square max-w-[280px] mx-auto rounded-[var(--radius-lg)] bg-gradient-to-br from-terracotta/15 to-sage/15 dark:from-terracotta/20 dark:to-sage/20 flex items-center justify-center"
        role="img"
        aria-label="Booking confirmation ticket"
      >
        <svg
          width="140"
          height="70"
          viewBox="0 0 240 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="8" y="8" width="224" height="104" rx="12" fill="#C45D3E" />
          <rect x="170" y="8" width="62" height="104" rx="12" fill="#FAF6F0" />
          <circle cx="185" cy="20" r="6" fill="#C45D3E" />
          <circle cx="185" cy="60" r="6" fill="#C45D3E" />
          <circle cx="185" cy="100" r="6" fill="#C45D3E" />
          <path
            d="M60 70 L85 95 L140 45"
            stroke="#FAF6F0"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="aspect-square max-w-[280px] mx-auto rounded-[var(--radius-lg)] overflow-hidden"
      style={{ background: "transparent" }}
    >
      <Canvas
        camera={{ position: [0, 0, 4], fov: 35 }}
        frameloop="always"
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }}
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <color attach="background" args={[isDark ? "#1a1816" : "#FAF6F0"]} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 3, 4]} intensity={1.2} castShadow />
        <directionalLight position={[-1.5, -1, 2]} intensity={0.5} />
        <TicketSceneInner />
      </Canvas>
    </div>
  );
}