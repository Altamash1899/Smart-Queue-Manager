"use client";

import { useEffect, useState } from "react";

/**
 * Premium confirmation ticket — static, no WebGL, no white-fringe artifacts.
 * Brand gradient + perforation + checkmark. Dark-safe (no warm-white on #1a1816).
 */
export function TicketScene({ className }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        className={`aspect-square max-w-[280px] mx-auto rounded-[var(--radius-lg)] bg-gradient-to-br from-terracotta/15 to-sage/15 dark:from-terracotta/20 dark:to-sage/20 flex items-center justify-center ${className ?? ""}`}
        role="img"
        aria-label="Booking confirmation ticket"
      >
        <div className="h-10 w-10 rounded-full bg-terracotta flex items-center justify-center">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 12 L10.5 16.5 L18 7.5" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`mx-auto flex justify-center ${className ?? ""}`}
      role="img"
      aria-label="Booking confirmation ticket"
    >
      <div className="relative w-[300px] max-w-[86vw]">
        {/* soft glow */}
        <div className="absolute inset-0 rounded-[20px] bg-terracotta/20 dark:bg-terracotta/15 blur-[18px] -z-10 translate-y-2" aria-hidden="true" />
        <svg
          viewBox="0 0 300 150"
          className="w-full h-auto drop-shadow-[0_10px_24px_rgba(196,93,62,0.22)] dark:drop-shadow-[0_10px_28px_rgba(0,0,0,0.55)]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sqTicket" x1="0" y1="0" x2="300" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C45D3E" />
              <stop offset="100%" stopColor="#A84A2E" />
            </linearGradient>
            <linearGradient id="sqTicketDark" x1="0" y1="0" x2="300" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#b45337" />
              <stop offset="100%" stopColor="#8a3d26" />
            </linearGradient>
          </defs>
          {/* main ticket */}
          <rect x="8" y="10" width="284" height="130" rx="14" fill="url(#sqTicket)" className="dark:fill-[url(#sqTicketDark)]" />
          {/* stub separator + perforation */}
          <line x1="212" y1="14" x2="212" y2="136" stroke="#F5F2ED" strokeWidth="1.1" strokeDasharray="6 7" opacity="0.9" />
          <circle cx="212" cy="18" r="7" fill="#1a1816" opacity="0" className="dark:opacity-100" />
          <circle cx="212" cy="18" r="5.5" fill="#F5F2ED" className="dark:fill-[#1a1816]" />
          <circle cx="212" cy="76" r="5.5" fill="#F5F2ED" className="dark:fill-[#1a1816]" />
          <circle cx="212" cy="132" r="5.5" fill="#F5F2ED" className="dark:fill-[#1a1816]" />
          {/* checkmark */}
          <g>
            <circle cx="92" cy="75" r="28" fill="#F5F2ED" fillOpacity="0.96" />
            <path d="M78 75 L89 86 L108 66" fill="none" stroke="#C45D3E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* label on ticket */}
          <text x="142" y="68" fill="#F5F2ED" fontSize="11" letterSpacing="3.2" fontWeight="600" opacity="0.95" fontFamily="Cabinet Grotesk, system-ui, sans-serif">CONFIRMED</text>
          <text x="142" y="88" fill="#F5F2ED" fontSize="10" letterSpacing="1.2" opacity="0.72" fontFamily="Cabinet Grotesk, system-ui, sans-serif">Smart Queue</text>
          {/* stub dots */}
          <circle cx="252" cy="52" r="2.2" fill="#F5F2ED" opacity="0.55" />
          <circle cx="252" cy="76" r="2.2" fill="#F5F2ED" opacity="0.55" />
          <circle cx="252" cy="100" r="2.2" fill="#F5F2ED" opacity="0.55" />
        </svg>
      </div>
    </div>
  );
}
