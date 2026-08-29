"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface CalendarMonthProps {
  /** Currently selected date (yyyy-MM-dd) */
  selectedDate: string;
  /** Callback when a date is clicked/selected */
  onSelect: (date: string) => void;
  /** Earliest selectable date (inclusive) */
  minDate: string;
  /** Latest selectable date (inclusive) */
  maxDate: string;
  /** Dates that have bookings (optional, for dots) */
  bookedDates?: Set<string>;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function parseISO(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function addMonths(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function CalendarMonth({
  selectedDate,
  onSelect,
  minDate,
  maxDate,
  bookedDates = new Set(),
}: CalendarMonthProps) {
  const prefersReduced = useReducedMotion();
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(parseISO(selectedDate)));
  const [focusedDay, setFocusedDay] = useState<Date | null>(() => parseISO(selectedDate));
  const gridRef = useRef<HTMLDivElement>(null);

  // Keep focusedDay in sync with selectedDate when it changes externally
  useEffect(() => {
    setFocusedDay(parseISO(selectedDate));
  }, [selectedDate]);

  const min = parseISO(minDate);
  const max = parseISO(maxDate);

  const goPrev = () => setViewMonth((m) => addMonths(m, -1));
  const goNext = () => setViewMonth((m) => addMonths(m, 1));

  const canGoPrev = viewMonth > startOfMonth(min);
  const canGoNext = viewMonth < startOfMonth(max);

  // Build the calendar grid for the current viewMonth
  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const firstWeekday = monthStart.getDay(); // 0=Su
  const daysInMonth = monthEnd.getDate();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells: (Date | null)[] = [];

  // Leading blanks
  for (let i = 0; i < firstWeekday; i++) cells.push(null);

  // Days of the month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(viewMonth.getFullYear(), viewMonth.getMonth(), d));
  }

  // Trailing blanks to fill 6 rows × 7 cols = 42
  while (cells.length < 42) cells.push(null);

  const handleKeyDown = (e: React.KeyboardEvent, day: Date | null) => {
    if (!day) return;
    let next: Date | null = null;
    switch (e.key) {
      case "ArrowRight":
        next = new Date(day.getTime() + 86400000);
        break;
      case "ArrowLeft":
        next = new Date(day.getTime() - 86400000);
        break;
      case "ArrowDown":
        next = new Date(day.getTime() + 7 * 86400000);
        break;
      case "ArrowUp":
        next = new Date(day.getTime() - 7 * 86400000);
        break;
      case "Home":
        next = new Date(day.getFullYear(), day.getMonth(), 1);
        break;
      case "End":
        next = new Date(day.getFullYear(), day.getMonth() + 1, 0);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        onSelect(formatISO(day));
        return;
      default:
        return;
    }
    if (next && next >= min && next <= max) {
      e.preventDefault();
      setFocusedDay(next);
      // Scroll into view if needed
      gridRef.current?.querySelector(`[data-day="${formatISO(next)}"]`)?.scrollIntoView({ block: "nearest" });
    }
  };

  const isSelected = (day: Date) => formatISO(day) === selectedDate;
  const isToday = (day: Date) => day.getTime() === today.getTime();
  const isInRange = (day: Date) => day >= min && day <= max;
  const hasBooking = (day: Date) => bookedDates.has(formatISO(day));

  return (
    <div className="space-y-4" role="region" aria-label="Calendar">
      {/* Header with month/year and navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={goPrev}
          disabled={!canGoPrev}
          aria-label="Previous month"
          className="p-1.5 rounded-[var(--radius-sm)] text-charcoal-light dark:text-[#b0a99f] hover:text-charcoal dark:hover:text-[#e8e4de] hover:bg-warm-gray dark:hover:bg-[#2a2622] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        <motion.h3
          initial={false}
          animate={{ opacity: 1 }}
          key={viewMonth.toISOString()}
          transition={{ duration: prefersReduced ? 0 : 0.2 }}
          className="font-display text-lg text-charcoal dark:text-[#e8e4de]"
        >
          {viewMonth.toLocaleString("en-US", { month: "long", year: "numeric" })}
        </motion.h3>

        <button
          onClick={goNext}
          disabled={!canGoNext}
          aria-label="Next month"
          className="p-1.5 rounded-[var(--radius-sm)] text-charcoal-light dark:text-[#b0a99f] hover:text-charcoal dark:hover:text-[#e8e4de] hover:bg-warm-gray dark:hover:bg-[#2a2622] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-charcoal-light dark:text-[#b0a99f] font-medium">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMonth.toISOString()}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: prefersReduced ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          ref={gridRef}
          className="grid grid-cols-7 gap-1"
          role="grid"
          aria-label="Days"
        >
          {cells.map((day, idx) => {
            if (!day) {
              return <div key={`blank-${idx}`} className="aspect-square" aria-hidden="true" />;
            }
            const iso = formatISO(day);
            const selected = isSelected(day);
            const todayFlag = isToday(day);
            const inRange = isInRange(day);
            const booked = hasBooking(day);
            const focused = focusedDay?.getTime() === day.getTime();

            return (
              <button
                key={iso}
                type="button"
                onClick={() => inRange && onSelect(iso)}
                onKeyDown={(e) => handleKeyDown(e, day)}
                disabled={!inRange}
                data-day={iso}
                tabIndex={focused && inRange ? 0 : -1}
                aria-label={`${day.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}${todayFlag ? ", today" : ""}${booked ? ", has booking" : ""}${selected ? ", selected" : ""}`}
                aria-selected={selected}
                aria-disabled={!inRange}
                role="gridcell"
                className={cn(
                  "relative aspect-square rounded-[var(--radius-sm)] font-ui text-sm transition-all duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-terracotta focus:ring-offset-2 focus:ring-offset-warm-white dark:focus:ring-offset-[#1a1816]",
                  inRange
                    ? "text-charcoal dark:text-[#e8e4de] hover:bg-warm-gray dark:hover:bg-[#2a2622]"
                    : "text-charcoal-light/40 dark:text-[#b0a99f]/50 cursor-not-allowed",
                  selected && "bg-charcoal text-warm-white dark:bg-[#302c28] dark:text-[#e8e4de]",
                  todayFlag && !selected && "ring-2 ring-terracotta ring-offset-2 ring-offset-warm-white dark:ring-offset-[#1a1816]",
                  booked && "font-semibold"
                )}
              >
                {day.getDate()}
                {booked && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-sage" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 text-xs text-charcoal-light dark:text-[#b0a99f]">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-terracotta" aria-hidden="true" />
          Today
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-[var(--radius-sm)] bg-charcoal dark:bg-[#302c28]" aria-hidden="true" />
          Selected
        </span>
        {bookedDates.size > 0 && (
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-sage" aria-hidden="true" />
            Has booking
          </span>
        )}
      </div>
    </div>
  );
}