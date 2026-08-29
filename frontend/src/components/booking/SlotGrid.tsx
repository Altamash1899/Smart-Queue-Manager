"use client";

import { useRef, useEffect } from "react";
import { useReducedMotion } from "motion/react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import type { SlotInfo } from "@/lib/api";

interface SlotGridProps {
  slots: SlotInfo[];
  selectedSlot: string | null;
  onSelect: (start: string) => void;
}

export function SlotGrid({ slots, selectedSlot, onSelect }: SlotGridProps) {
  const prefersReduced = useReducedMotion();
  const gridRef = useRef<HTMLUListElement>(null);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const buttons = gridRef.current?.querySelectorAll<HTMLButtonElement>(
        'button[role="option"]:not([disabled])'
      );
      if (!buttons?.length) return;

      const currentIndex = Array.from(buttons).findIndex((b) =>
        b === document.activeElement
      );
      let nextIndex = currentIndex;

      switch (e.key) {
        case "ArrowRight":
          nextIndex = (currentIndex + 1) % buttons.length;
          e.preventDefault();
          break;
        case "ArrowLeft":
          nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
          e.preventDefault();
          break;
        case "ArrowDown":
          nextIndex = Math.min(currentIndex + 2, buttons.length - 1);
          e.preventDefault();
          break;
        case "ArrowUp":
          nextIndex = Math.max(currentIndex - 2, 0);
          e.preventDefault();
          break;
        case "Home":
          nextIndex = 0;
          e.preventDefault();
          break;
        case "End":
          nextIndex = buttons.length - 1;
          e.preventDefault();
          break;
      }
      buttons[nextIndex]?.focus();
    };

    gridRef.current?.addEventListener("keydown", handleKeyDown);
    return () => gridRef.current?.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="space-y-4" role="list" aria-label="Available time slots">
      <AnimatePresence mode="popLayout">
        <motion.ul
          ref={gridRef}
          key={slots.length}
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0 : 0.2, staggerChildren: prefersReduced ? 0 : 0.04 }}
          className="grid grid-cols-2 sm:grid-cols-3 gap-3"
          role="listbox"
          aria-label="Time slots"
        >
          {slots.map((slot, idx) => {
            const isSelected = selectedSlot === slot.start;
            const isBooked = slot.booked;
            const isAvailable = slot.available;

            const handleClick = (e: React.MouseEvent) => {
              if (!isAvailable) return;
              e.preventDefault();
              e.stopPropagation();
              onSelect(slot.start);
            };

            const handleKeyDown = (e: React.KeyboardEvent) => {
              if ((e.key === "Enter" || e.key === " ") && isAvailable) {
                e.preventDefault();
                onSelect(slot.start);
              }
            };

            return (
              <motion.li
                key={slot.start}
                initial={{ opacity: 0, scale: 0.92, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -8 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.25,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ "--i": idx } as React.CSSProperties}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={!isAvailable}
                  aria-label={
                    isBooked
                      ? `${slot.start} – ${slot.end}, booked`
                      : isAvailable
                      ? `${slot.start} – ${slot.end}, available`
                      : `${slot.start} – ${slot.end}, unavailable`
                  }
                  disabled={!isAvailable}
                  onClick={handleClick}
                  onKeyDown={handleKeyDown}
                  tabIndex={isSelected || idx === 0 ? 0 : -1}
                  className={cn(
                    "relative w-full px-2 py-2.5 rounded-[var(--radius-md)] font-ui text-sm font-medium transition-all duration-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-warm-white dark:focus-visible:ring-offset-[#1a1816]",
                    isAvailable
                      ? "bg-warm-white dark:bg-[#2a2622] text-charcoal dark:text-[#e8e4de] border border-warm-gray-dark dark:border-[#3a3632] hover:border-terracotta dark:hover:border-[#4a4540] hover:bg-terracotta/5 dark:hover:bg-[#2a2622] hover:shadow-[0_4px_12px_rgba(196,93,62,0.15)] cursor-pointer active:scale-[0.98]"
                      : isBooked
                      ? "bg-warm-gray dark:bg-[#2a2622] text-charcoal-light/50 dark:text-[#b0a99f]/50 border border-warm-gray-dark dark:border-[#3a3632] cursor-not-allowed"
                      : "bg-warm-gray dark:bg-[#2a2622] text-charcoal-light/30 dark:text-[#b0a99f]/30 border border-warm-gray-dark dark:border-[#3a3632] cursor-not-allowed"
                  )}
                >
                  <span className="flex items-center justify-center h-full gap-1 whitespace-nowrap">
                    <span className="font-display text-sm">{slot.start}</span>
                    <span className="text-charcoal-light/40 dark:text-[#b0a99f]/40">–</span>
                    <span className="font-display text-sm">{slot.end}</span>
                  </span>

                  <AnimatePresence>
                    {isSelected && (
                      <motion.span
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 45 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gradient-to-br from-terracotta to-terracotta-dark text-white text-xs flex items-center justify-center shadow-[0_2px_8px_rgba(196,93,62,0.4)]"
                        aria-hidden="true"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {slot.booked && (
                    <span className="absolute bottom-1 right-1 text-[10px] text-terracotta font-semibold bg-warm-white/80 dark:bg-[#222019]/80 px-1 rounded" aria-hidden="true">
                      Booked
                    </span>
                  )}

                  {isSelected && (
                    <span className="absolute inset-0 ring-2 ring-terracotta ring-offset-2 ring-offset-warm-white dark:ring-offset-[#1a1816] rounded-[var(--radius-md)] pointer-events-none" aria-hidden="true" />
                  )}
                </button>
              </motion.li>
            );
          })}
        </motion.ul>
      </AnimatePresence>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs text-charcoal-light dark:text-[#b0a99f] mt-2"
      >
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[var(--radius-sm)] bg-warm-white dark:bg-[#222019] border border-warm-gray-dark dark:border-[#3a3632] shadow-sm" aria-hidden="true" />
          <span className="font-medium text-charcoal dark:text-[#e8e4de]">Available</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[var(--radius-sm)] bg-charcoal dark:bg-[#e8e4de] text-warm-white dark:text-[#1a1816]" aria-hidden="true" />
          <span className="font-medium text-charcoal dark:text-[#e8e4de]">Selected</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[var(--radius-sm)] bg-warm-gray dark:bg-[#2a2622]" aria-hidden="true" />
          <span className="font-medium text-charcoal dark:text-[#e8e4de]">Booked</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[var(--radius-sm)] bg-warm-gray dark:bg-[#2a2622] opacity-30" aria-hidden="true" />
          <span className="font-medium text-charcoal dark:text-[#e8e4de]">Unavailable</span>
        </span>
      </motion.div>
    </div>
  );
}