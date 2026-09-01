"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { serviceAPI, bookingAPI, type Service, type DayAvailability, type SlotInfo } from "@/lib/api";
import { CalendarMonth } from "@/components/booking/CalendarMonth";
import { SlotGrid } from "@/components/booking/SlotGrid";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const TicketScene = dynamic(
  () => import("@/components/booking/TicketScene").then((mod) => mod.TicketScene),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-square max-w-[280px] mx-auto rounded-[var(--radius-lg)] bg-gradient-to-br from-terracotta/10 to-sage/10 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terracotta border-t-transparent rounded-full animate-spin" />
      </div>
    ),
  }
);

interface BookingStepState {
  step: "select-service" | "select-slot" | "review" | "success";
  service: Service | null;
  date: string | null;
  slot: string | null;
  availability: DayAvailability | null;
  loading: boolean;
  loadingAvailability: boolean;
  error: string;
  submitting: boolean;
}

function BookPageContent() {
  const prefersReduced = useReducedMotion();
  const router = useRouter();

  const [state, setState] = useState<BookingStepState>({
    step: "select-service",
    service: null,
    date: null,
    slot: null,
    availability: null,
    loading: true,
    loadingAvailability: false,
    error: "",
    submitting: false,
  });

  const [services, setServices] = useState<Service[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Load services on mount
  useEffect(() => {
    serviceAPI
      .getAll()
      .then((res) => setServices(res.data.filter((s) => s.active)))
      .catch(() => setState((s) => ({ ...s, error: "Failed to load services." })))
      .finally(() => setState((s) => ({ ...s, loading: false })));
  }, []);

  // Fetch availability when service+date selected
  const loadAvailability = useCallback(async (serviceId: number, date: string) => {
    try {
      const res = await bookingAPI.getAvailability(serviceId, date);
      setState((s) => ({ ...s, availability: res.data, error: "", loading: false, loadingAvailability: false }));
    } catch (err) {
      setState((s) => ({ ...s, error: "Failed to load availability.", availability: null, loading: false, loadingAvailability: false }));
    }
  }, []);

  const selectService = (service: Service) => {
    const today = new Date().toISOString().split("T")[0];
    setState((s) => ({ ...s, service, step: "select-slot", date: today, slot: null, availability: null, loading: false, loadingAvailability: true }));
    loadAvailability(service.id, today);
  };

  const selectDate = (date: string) => {
    if (!state.service) return;
    setState((s) => ({ ...s, date, slot: null, availability: null, loadingAvailability: true }));
    loadAvailability(state.service.id, date);
  };

  const selectSlot = (start: string) => {
    setState((s) => ({ ...s, slot: start, step: "review" }));
  };

  const goBack = () => {
    if (state.step === "select-slot") setState((s) => ({ ...s, step: "select-service", date: null, availability: null, loadingAvailability: false }));
    else if (state.step === "review") setState((s) => ({ ...s, step: "select-slot", slot: null }));
  };

  const handleConfirm = async () => {
    if (!state.service || !state.date || !state.slot) return;
    setState((s) => ({ ...s, submitting: true, error: "" }));
    try {
      const res = await bookingAPI.create({
        serviceId: state.service.id,
        date: state.date,
        startTime: state.slot,
      });
      localStorage.setItem("lastBooking", JSON.stringify(res.data));
      setState((s) => ({ ...s, step: "success", submitting: false }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Booking failed. Please try again.";
      if (msg.includes("just booked") && state.service && state.date) loadAvailability(state.service.id, state.date);
      setState((s) => ({ ...s, submitting: false, error: msg }));
    }
  };

  const handleBookAnother = () => {
    localStorage.removeItem("lastBooking");
    setState((s) => ({
      ...s,
      step: "select-service",
      service: null,
      date: null,
      slot: null,
      availability: null,
      loadingAvailability: false,
      error: "",
    }));
  };

  if (state.loading) {
    return (
      <>
        <AnimatedBackground />
        <Navbar />
        <main className="min-h-[calc(100svh-4rem)] flex items-center justify-center px-4 py-16">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-3 border-terracotta border-t-transparent rounded-full animate-spin" />
            <p className="font-ui text-charcoal-light dark:text-[#b0a99f]">Preparing your booking experience…</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AnimatedBackground />
      <Navbar />
      <main id="main-content" className="min-h-[calc(100svh-4rem)] relative">
        <motion.div
          ref={scrollContainerRef}
          className="relative z-10 min-h-[calc(100svh-4rem)]"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            {/* Progress indicator */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mb-10"
            >
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-4">
                {["Service", "Date & Time", "Review", "Confirmed"].map((label, i) => (
                  <motion.span
                    key={label}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.08 }}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] font-medium text-sm transition-all",
                      i + 1 <=
                        (state.step === "select-service" ? 1 : state.step === "select-slot" ? 2 : state.step === "review" ? 3 : 4)
                        ? "bg-charcoal text-warm-white shadow-[0_2px_8px_rgba(45,42,38,0.2)]"
                        : "bg-warm-gray dark:bg-[#2a2622] text-charcoal-light dark:text-[#b0a99f]"
                    )}
                  >
                    {i + 1 < 4 && (
                      <motion.span
                        initial={{ width: 0 }}
                        animate={{ width: 16 }}
                        transition={{ delay: i * 0.08, duration: 0.4 }}
                        className="h-0.5 bg-terracotta rounded-full"
                      />
                    )}
                    <span>{label}</span>
                  </motion.span>
                ))}
              </div>

              <p className="text-sm font-medium tracking-widest uppercase text-terracotta mb-2">
                Plan ahead
              </p>
              <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">Book a one-hour slot.</h1>
              <p className="text-charcoal-light dark:text-[#b0a99f] mt-2 max-w-xl">
                Choose a service, pick a date, and reserve your hour. We&apos;ll send a confirmation
                and remind you when your time approaches.
              </p>
            </motion.div>

            {state.error && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="mb-6 p-4 bg-terracotta/10 dark:bg-terracotta/15 border border-terracotta/20 dark:border-terracotta/30 rounded-[var(--radius-md)] text-sm text-terracotta max-w-xl flex items-start gap-3"
                role="alert"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0 mt-0.5" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{state.error}</span>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {/* STEP 1: Select Service */}
              {state.step === "select-service" && (
                <motion.div
                  key="service"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8"
                  >
                    <p className="text-sm font-medium tracking-widest uppercase text-terracotta mb-3">Choose a service</p>
                    <h2 className="display-md text-charcoal dark:text-[#e8e4de]">Pick the counter you need.</h2>
                  </motion.div>

                  <AnimatePresence mode="popLayout">
                    <motion.div
                      key={services.length}
                      layout
                      className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
                    >
                      {services.map((service, idx) => (
                        <motion.button
                          key={service.id}
                          initial={{ opacity: 0, scale: 0.95, y: 16 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: -16 }}
                          transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                          onClick={() => selectService(service)}
                          className={cn(
                            "group relative p-6 text-left bg-warm-white dark:bg-[#222019] border-hairline rounded-[var(--radius-xl)] transition-all duration-300 cursor-pointer overflow-hidden",
                            "hover:bg-warm-gray dark:hover:bg-[#2a2622] hover:border-terracotta hover:shadow-[0_8px_24px_rgba(196,93,62,0.12)]"
                          )}
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-terracotta/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true" />
                          <span className="relative font-display text-4xl mb-4 block text-terracotta/30">
                            {service.tokenPrefix}
                          </span>
                          <h3 className="relative font-ui font-semibold text-lg text-charcoal dark:text-[#e8e4de] mb-2">
                            {service.serviceName}
                          </h3>
                          <p className="relative text-sm text-charcoal-light dark:text-[#b0a99f] leading-relaxed">
                            {service.description}
                          </p>
                          <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="absolute bottom-4 right-4 text-terracotta font-medium text-sm opacity-60 group-hover:opacity-100 transition-opacity"
                          >
                            Select →
                          </motion.div>
                        </motion.button>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              )}

              {/* STEP 2: Select Date & Slot */}
              {state.step === "select-slot" && state.service && (
                <motion.div
                  key="slot"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-medium tracking-widest uppercase text-terracotta mb-2">
                        {state.service.serviceName}
                      </p>
                      <motion.h2
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="display-md text-charcoal dark:text-[#e8e4de]"
                      >
                        {state.availability
                          ? new Date(state.availability.date).toLocaleDateString("en-US", {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Loading availability…"}
                      </motion.h2>
                    </div>
                    <motion.div
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      layout
                    >
                      <Button variant="secondary" onClick={goBack} size="sm">
                        Change service
                      </Button>
                    </motion.div>
                  </motion.div>

                  {state.availability ? (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      className="grid lg:grid-cols-[1fr_380px] gap-8"
                    >
                      {/* Calendar Panel */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="space-y-5"
                      >
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-center justify-between mb-4"
                        >
                          <h3 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de]">Select a date</h3>
                          <span className="text-sm text-charcoal-light dark:text-[#b0a99f] font-medium">
                            {state.availability.minDate} – {state.availability.maxDate}
                          </span>
                        </motion.div>

                        <CalendarMonth
                          selectedDate={state.date || state.availability.date}
                          onSelect={selectDate}
                          minDate={state.availability.minDate}
                          maxDate={state.availability.maxDate}
                        />

                        {!state.date && (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-sm text-charcoal-light dark:text-[#b0a99f] text-center py-4 bg-warm-gray/50 dark:bg-[#2a2622]/50 rounded-[var(--radius-md)]"
                          >
                            Select a date above to see available slots.
                          </motion.p>
                        )}
                      </motion.div>

                      {/* Slot Grid Panel */}
                      {state.date && (
                        <motion.div
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 }}
                          className="lg:sticky lg:top-24 lg:self-start"
                        >
                          <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark dark:border-[#3a3632]">
                            <CardContent className="p-5">
                              {state.loadingAvailability ? (
                                <div className="flex flex-col items-center gap-3 py-8">
                                  <div className="w-8 h-8 border-2 border-terracotta border-t-transparent rounded-full animate-spin" />
                                  <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">Loading slots…</p>
                                </div>
                              ) : state.availability ? (
                                <>
                                  <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de]">Available slots</h3>
                                    <span className="text-xs text-charcoal-light dark:text-[#b0a99f] bg-warm-gray dark:bg-[#2a2622] px-2 py-0.5 rounded-full">
                                      {state.availability.slots.filter(s => s.available).length} available
                                    </span>
                                  </div>
                                  <SlotGrid
                                    slots={state.availability.slots}
                                    selectedSlot={state.slot}
                                    onSelect={selectSlot}
                                  />
                                  {state.slot && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                      className="mt-5"
                                    >
                                      <Button
                                        onClick={() => setState((s) => ({ ...s, step: "review" }))}
                                        size="lg"
                                        className="w-full"
                                      >
                                        Review &rarr;
                                      </Button>
                                    </motion.div>
                                  )}
                                </>
                              ) : (
                                <div className="flex flex-col items-center gap-3 py-8">
                                  <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">No availability data</p>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      )}
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center gap-4 py-16">
                      <div className="w-10 h-10 border-3 border-terracotta border-t-transparent rounded-full animate-spin" />
                      <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">Loading available dates and slots…</p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 3: Review & Confirm */}
              {state.step === "review" && state.service && state.date && state.slot && state.availability && (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, scale: 0.98, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -16 }}
                  transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-xl mx-auto"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 text-center"
                  >
                    <p className="text-sm font-medium tracking-widest uppercase text-sage-dark mb-3">
                      Review your booking
                    </p>
                    <h2 className="display-md text-charcoal dark:text-[#e8e4de]">Confirm the details below</h2>
                  </motion.div>

                  <Card variant="elevated" className="overflow-hidden">
                    <div className="bg-gradient-to-r from-terracotta/10 dark:from-terracotta/15 to-sage/10 dark:to-sage/15 px-6 py-4 border-b border-warm-gray-dark dark:border-[#3a3632]">
                      <p className="text-sm font-medium tracking-widest uppercase text-terracotta">Booking summary</p>
                    </div>
                    <CardContent className="p-6 space-y-4">
                      <div className="flex items-center gap-4 p-4 bg-warm-white dark:bg-[#222019] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                        <div className="w-14 h-14 rounded-[var(--radius-lg)] bg-gradient-to-br from-terracotta to-terracotta-dark flex items-center justify-center flex-shrink-0">
                          <span className="font-display text-3xl text-white">{state.service.tokenPrefix}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de]">{state.service.serviceName}</h3>
                          <p className="text-sm text-charcoal-light dark:text-[#b0a99f] mt-0.5">{state.service.description}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-warm-white dark:bg-[#222019] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                          <p className="text-xs font-medium tracking-widest uppercase text-terracotta mb-1">Date</p>
                          <p className="font-display text-lg text-charcoal dark:text-[#e8e4de]">
                            {new Date(state.date).toLocaleDateString("en-US", {
                              weekday: "long",
                              month: "long",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <div className="p-4 bg-warm-white dark:bg-[#222019] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                          <p className="text-xs font-medium tracking-widest uppercase text-terracotta mb-1">Time</p>
                          <p className="font-display text-lg text-terracotta">
                            {state.slot} – {state.availability.slots.find((s) => s.start === state.slot)?.end || ""}
                          </p>
                        </div>
                      </div>

                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="p-4 bg-gradient-to-r from-terracotta/5 dark:from-terracotta/10 to-sage/5 dark:to-sage/10 rounded-[var(--radius-md)] border border-terracotta/20 dark:border-terracotta/30"
                      >
                        <div className="flex items-center gap-2 text-sm text-terracotta">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                          </svg>
                          <span className="font-medium">Confirmation will be sent to your notifications</span>
                        </div>
                      </motion.div>

                      {state.error && (
                        <motion.p
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-sm text-terracotta flex items-center gap-2"
                          role="alert"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                          </svg>
                          <span>{state.error}</span>
                        </motion.p>
                      )}

                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <Button
                          onClick={handleConfirm}
                          disabled={state.submitting}
                          size="lg"
                          className="w-full sm:flex-1 group"
                        >
                          {state.submitting ? (
                            <>
                              <motion.div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                              Confirming…
                            </>
                          ) : (
                            <>
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                              </svg>
                              Confirm booking
                            </>
                          )}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={goBack}
                          disabled={state.submitting}
                          className="w-full sm:flex-1"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                            <path d="M19 12H5M12 19l-7-7 7-7" />
                          </svg>
                          Go back
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* STEP 4: Success */}
              {state.step === "success" && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-xl mx-auto text-center"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="mb-8"
                  >
                    <TicketScene />
                  </motion.div>

                  <BookingSuccess onBookAnother={handleBookAnother} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </main>
    </>
  );
}

// Success component
function BookingSuccess({ onBookAnother }: { onBookAnother: () => void }) {
  const [booking, setBooking] = useState<{
    serviceName: string;
    date: string;
    startTime: string;
    endTime: string;
  } | null>(null);

  const { user } = useAuth();
  const accountLabel = user?.name ?? null;

  useEffect(() => {
    const stored = localStorage.getItem("lastBooking");
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setBooking({
          serviceName: data.serviceName,
          date: data.date,
          startTime: data.startTime,
          endTime: data.endTime,
        });
      } catch { /* ignore */ }
    }
  }, []);

  return (
    <div>
      {booking && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <p className="text-sm font-medium tracking-widest uppercase text-sage-dark mb-3">
              Booking confirmed
            </p>
            {accountLabel && (
              <p className="inline-flex items-center justify-center gap-2 mx-auto mb-3 px-3 py-1.5 rounded-full bg-warm-gray dark:bg-[#2a2622] border border-warm-gray-dark dark:border-[#3a3632] text-sm text-charcoal dark:text-[#e8e4de]">
                <span className="h-6 w-6 inline-flex items-center justify-center rounded-full bg-terracotta text-white text-xs font-semibold" aria-hidden="true">
                  {accountLabel.trim().charAt(0).toUpperCase()}
                </span>
                Booked by <span className="font-semibold">{accountLabel}</span>
              </p>
            )}
            <p className="font-display text-4xl text-charcoal dark:text-[#e8e4de] mb-1">{booking.serviceName}</p>
            <p className="text-charcoal-light dark:text-[#b0a99f] mb-1">
              {new Date(booking.date).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <p className="font-display text-2xl text-terracotta mb-1">
              {booking.startTime} – {booking.endTime}
            </p>
            <p className="text-sm text-charcoal-light dark:text-[#b0a99f] mt-4 max-w-md mx-auto">
              A confirmation has been sent to your notifications. We&apos;ll remind you before your slot.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Button
              onClick={() => { localStorage.removeItem("lastBooking"); window.location.href = "/my-bookings"; }}
              size="lg"
              className="w-full sm:flex-1"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8" />
                <path d="M9 10l3 3 4-4" />
              </svg>
              View my bookings
            </Button>
            <Button
              variant="secondary"
              onClick={onBookAnother}
              size="lg"
              className="w-full sm:flex-1"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Book another slot
            </Button>
          </motion.div>
        </>
      )}
    </div>
  );
}

export default function BookPage() {
  return (
    <ProtectedRoute requiredRole="USER">
      <BookPageContent />
    </ProtectedRoute>
  );
}