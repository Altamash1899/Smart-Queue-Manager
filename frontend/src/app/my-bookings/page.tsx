"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/ErrorState";
import { bookingAPI, type Booking, type DayAvailability } from "@/lib/api";
import { formatDate, formatStatus } from "@/lib/utils";
import { CalendarMonth } from "@/components/booking/CalendarMonth";
import { SlotGrid } from "@/components/booking/SlotGrid";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { cn } from "@/lib/utils";

const TABS = ["Upcoming", "Past"] as const;
type Tab = (typeof TABS)[number];

function MyBookingsContent() {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<Tab>("Upcoming");
  const [upcoming, setUpcoming] = useState<Booking[]>([]);
  const [past, setPast] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Reschedule modal state
  const [rescheduleBooking, setRescheduleBooking] = useState<Booking | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleSlot, setRescheduleSlot] = useState("");
  const [rescheduleAvailability, setRescheduleAvailability] = useState<DayAvailability | null>(null);
  const [rescheduleError, setRescheduleError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [upRes, pastRes] = await Promise.all([
        bookingAPI.getUpcoming(),
        bookingAPI.getPast(),
      ]);
      setUpcoming(upRes.data);
      setPast(pastRes.data);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCancel = async (booking: Booking) => {
    if (!window.confirm(`Cancel booking for ${booking.serviceName} on ${booking.date} at ${booking.startTime}?`)) return;
    try {
      await bookingAPI.cancel(booking.id);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to cancel.");
    }
  };

  const openReschedule = async (booking: Booking) => {
    setRescheduleBooking(booking);
    setRescheduleError("");
    setRescheduleDate("");
    setRescheduleSlot("");
    setRescheduleAvailability(null);
    try {
      const res = await bookingAPI.getAvailability(booking.serviceId, booking.date);
      setRescheduleAvailability(res.data);
      setRescheduleDate(booking.date);
    } catch { /* ignore */ }
  };

  const closeReschedule = () => {
    setRescheduleBooking(null);
    setRescheduleAvailability(null);
  };

  const handleRescheduleDateSelect = async (date: string) => {
    if (!rescheduleBooking || !rescheduleAvailability) return;
    setRescheduleDate(date);
    setRescheduleSlot("");
    try {
      const res = await bookingAPI.getAvailability(rescheduleBooking.serviceId, date);
      setRescheduleAvailability(res.data);
    } catch { /* ignore */ }
  };

  const handleRescheduleConfirm = async () => {
    if (!rescheduleBooking || !rescheduleSlot) return;
    setRescheduleError("");
    try {
      await bookingAPI.reschedule(rescheduleBooking.id, { date: rescheduleDate, startTime: rescheduleSlot });
      closeReschedule();
      load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reschedule.";
      if (msg.includes("just booked") && rescheduleBooking) {
        const res = await bookingAPI.getAvailability(rescheduleBooking.serviceId, rescheduleDate);
        setRescheduleAvailability(res.data);
      }
      setRescheduleError(msg);
    }
  };

  const bookings = activeTab === "Upcoming" ? upcoming : past;

  return (
    <>
      <AnimatedBackground />
      <Navbar />
      <main id="main-content" className="min-h-[calc(100svh-4rem)]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10"
          >
            <p className="text-sm font-medium tracking-widest uppercase text-terracotta mb-2">
              My bookings
            </p>
            <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">Upcoming & past reservations</h1>
            <p className="text-charcoal-light dark:text-[#b0a99f] mt-2 max-w-xl">
              Manage your advance bookings — reschedule or cancel with one click.
            </p>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8"
          >
            <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark dark:border-[#3a3632] hover:border-terracotta/30 transition-colors">
              <CardContent className="p-4">
                <p className="text-xs font-medium tracking-widest uppercase text-terracotta dark:text-[#d4795e] mb-1">Upcoming</p>
                <p className="font-display text-2xl text-charcoal dark:text-[#e8e4de]">{upcoming.length}</p>
              </CardContent>
            </Card>
<Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark dark:border-[#3a3632] hover:border-sage/30 transition-colors">
                <CardContent className="p-4">
                  <p className="text-xs font-medium tracking-widest uppercase text-sage-dark dark:text-[#9aaa8a] mb-1">Completed</p>
                  <p className="font-display text-2xl text-sage-dark dark:text-[#9aaa8a]">{past.filter(b => b.status === "CONFIRMED" && new Date(b.date).getTime() < Date.now()).length}</p>
                </CardContent>
              </Card>
            <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark dark:border-[#3a3632] hover:border-terracotta/30 transition-colors">
              <CardContent className="p-4">
                <p className="text-xs font-medium tracking-widest uppercase text-terracotta dark:text-[#d4795e] mb-1">Cancelled</p>
                <p className="font-display text-2xl text-terracotta dark:text-[#d4795e]">{past.filter(b => b.status === "CANCELLED").length}</p>
              </CardContent>
            </Card>
            <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark dark:border-[#3a3632] hover:border-gold/30 transition-colors">
              <CardContent className="p-4">
                <p className="text-xs font-medium tracking-widest uppercase text-gold dark:text-[#c9a84c] mb-1">Total</p>
                <p className="font-display text-2xl text-charcoal dark:text-[#e8e4de]">{upcoming.length + past.length}</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tab bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex gap-2 mb-8 overflow-x-auto pb-1"
            role="tablist"
          >
            {TABS.map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-5 py-2.5 text-sm font-medium rounded-[var(--radius-sm)] whitespace-nowrap transition-all duration-200",
                  activeTab === tab
                    ? "bg-charcoal text-warm-white shadow-[0_2px_8px_rgba(45,42,38,0.2)]"
                    : "bg-warm-white dark:bg-[#222019] text-charcoal-light dark:text-[#b0a99f] border border-warm-gray-dark dark:border-[#3a3632] hover:border-terracotta hover:bg-terracotta/5 dark:hover:bg-terracotta/10"
                )}
              >
                {tab}
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="ml-2 px-2 py-0.5 text-xs rounded-full bg-terracotta/10 text-terracotta"
                >
                  {activeTab === "Upcoming" ? upcoming.length : past.length}
                </motion.span>
              </button>
            ))}
          </motion.div>

          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center py-24"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-3 border-terracotta border-t-transparent rounded-full animate-spin" />
                <p className="font-ui text-charcoal-light dark:text-[#b0a99f]">Loading your bookings…</p>
              </div>
            </motion.div>
          ) : loadError ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <ErrorState onRetry={load} />
            </motion.div>
          ) : bookings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark dark:border-[#3a3632]">
                <CardContent className="p-12 text-center">
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="inline-block w-16 h-16 rounded-full bg-terracotta/10 flex items-center justify-center mb-4"
                  >
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-terracotta" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </motion.div>
                  <h3 className="font-ui font-semibold text-xl text-charcoal dark:text-[#e8e4de] mb-2">
                    {activeTab === "Upcoming" ? "No upcoming bookings" : "No past bookings yet"}
                  </h3>
                  <p className="text-charcoal-light dark:text-[#b0a99f] mb-6 max-w-md mx-auto">
                    {activeTab === "Upcoming"
                      ? "Reserve your hour in advance and skip the wait."
                      : "Your booking history will appear here once you complete or cancel a reservation."}
                  </p>
                  <Button onClick={() => window.location.href = "/book"} size="lg">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    Book a slot
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ staggerChildren: prefersReduced ? 0 : 0.06 }}
                  className="space-y-4"
                >
                  {bookings.map((booking, i) => (
                    <motion.div
                      key={booking.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: prefersReduced ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Card className={cn(
                        "bg-warm-white dark:bg-[#222019] border-warm-gray-dark dark:border-[#3a3632]",
                        "hover:border-terracotta/30 hover:shadow-[0_4px_16px_rgba(196,93,62,0.08)]",
                        "transition-all duration-300"
                      )}>
                        <CardContent className="p-5 sm:p-6">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex-1 min-w-0 flex items-center gap-4">
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: i * 0.06, type: "spring", stiffness: 300, damping: 20 }}
                                className="w-12 h-12 rounded-[var(--radius-lg)] bg-gradient-to-br from-terracotta to-terracotta-dark flex items-center justify-center flex-shrink-0"
                              >
                                <span className="font-display text-2xl text-white">{booking.serviceName.charAt(0)}</span>
                              </motion.div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-3 flex-wrap">
                                  <p className="font-display text-xl text-charcoal dark:text-[#e8e4de] truncate">
                                    {booking.serviceName}
                                  </p>
                                  <Badge
                                    variant={
                                      booking.status === "CONFIRMED" ? "serving"
                                      : "cancelled"
                                    }
                                  >
                                    {formatStatus(booking.status)}
                                  </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-charcoal-light dark:text-[#b0a99f]">
                                  <span className="flex items-center gap-1.5 font-medium text-charcoal dark:text-[#e8e4de]">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                      <line x1="16" y1="2" x2="16" y2="6" />
                                      <line x1="8" y1="2" x2="8" y2="6" />
                                      <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                    {new Date(booking.date).toLocaleDateString("en-US", {
                                      weekday: "long",
                                      month: "long",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </span>
                                  <span className="flex items-center gap-1.5 font-display text-terracotta">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                      <circle cx="12" cy="12" r="10" />
                                      <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    {booking.startTime} – {booking.endTime}
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                      <circle cx="12" cy="12" r="10" />
                                      <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    Booked {new Date(booking.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 sm:ml-4">
                              {booking.status === "CONFIRMED" && booking.cancellable && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleCancel(booking)}
                                  className="text-terracotta hover:bg-terracotta/10 hover:text-terracotta"
                                >
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-1.5" aria-hidden="true">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                                  </svg>
                                  Cancel
                                </Button>
                              )}
                              {booking.status === "CONFIRMED" && booking.reschedulable && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => openReschedule(booking)}
                                  className="group"
                                >
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-1.5 group-hover:rotate-12 transition-transform" aria-hidden="true">
                                    <path d="M23 4v6h-6" />
                                    <path d="M1 20v-6h6" />
                                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                                  </svg>
                                  Reschedule
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          )}

          {/* Reschedule Modal */}
          <AnimatePresence>
            {rescheduleBooking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                aria-labelledby="reschedule-title"
                onClick={closeReschedule}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 16 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full max-w-md bg-warm-white dark:bg-[#1a1816] rounded-[var(--radius-xl)] p-6 shadow-[0_24px_48px_rgba(0,0,0,0.15)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 id="reschedule-title" className="font-ui font-semibold text-xl text-charcoal dark:text-[#e8e4de]">
                      Reschedule booking
                    </h2>
                    <button
                      onClick={closeReschedule}
                      className="p-1.5 text-charcoal-light dark:text-[#b0a99f] hover:text-charcoal dark:hover:text-[#e8e4de] rounded-[var(--radius-sm)] hover:bg-warm-gray dark:hover:bg-[#2a2622] transition-colors"
                      aria-label="Close"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <p className="text-sm text-charcoal-light dark:text-[#b0a99f] mb-5">
                    {rescheduleBooking.serviceName} · {rescheduleBooking.startTime} – {rescheduleBooking.endTime}
                  </p>

                  {rescheduleAvailability && (
                    <>
                      <CalendarMonth
                        selectedDate={rescheduleDate}
                        onSelect={handleRescheduleDateSelect}
                        minDate={rescheduleAvailability.minDate}
                        maxDate={rescheduleAvailability.maxDate}
                      />
                      {rescheduleDate && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4"
                        >
                          <SlotGrid
                            slots={rescheduleAvailability.slots}
                            selectedSlot={rescheduleSlot}
                            onSelect={setRescheduleSlot}
                          />
                          {rescheduleSlot && (
                            <motion.div
                              initial={{ opacity: 0, y: 8, scale: 0.98 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{ type: "spring", stiffness: 400, damping: 25 }}
                              className="mt-4"
                            >
                              <Button
                                onClick={handleRescheduleConfirm}
                                disabled={rescheduleSlot === ""}
                                className="w-full"
                              >
                                Confirm reschedule
                              </Button>
                            </motion.div>
                          )}
                        </motion.div>
                      )}
                    </>
                  )}

                  {rescheduleError && (
                    <motion.p
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 text-sm text-terracotta flex items-center gap-2"
                      role="alert"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span>{rescheduleError}</span>
                    </motion.p>
                  )}

                  <Button variant="secondary" onClick={closeReschedule} className="w-full mt-5">
                    Cancel
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}

export default function MyBookingsPage() {
  return (
    <ProtectedRoute requiredRole="USER">
      <MyBookingsContent />
    </ProtectedRoute>
  );
}