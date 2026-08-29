"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/ErrorState";
import { tokenAPI, serviceAPI, type Token, type Service, type QueueStatus } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { AnimatedBackground } from "@/components/AnimatedBackground";

function DashboardContent() {
  const prefersReduced = useReducedMotion();
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [activeToken, setActiveToken] = useState<Token | null>(null);
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [upcomingBookings, setUpcomingBookings] = useState<Array<{id: number; serviceName: string; date: string; startTime: string; endTime: string}>>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [servicesRes, tokensRes] = await Promise.all([
        serviceAPI.getAll(),
        tokenAPI.getMy(),
      ]);
      setServices(servicesRes.data);
      const token = tokensRes.data ?? null;
      setActiveToken(token && token.id ? token : null);

      if (token?.serviceId) {
        const statusRes = await tokenAPI.getStatus(token.serviceId);
        setQueueStatus(statusRes.data);
      }

      // Load upcoming bookings (we'd need to call the booking API here)
      // For now, we'll keep it simple
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <AnimatedBackground />
      <Navbar />
      <main id="main-content" className="min-h-[calc(100svh-4rem)]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10"
          >
            <p className="text-sm font-medium tracking-widest uppercase text-terracotta mb-2">
              Your dashboard
            </p>
            <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">
              Hello, {user?.name?.split(" ")[0]}
            </h1>
            <p className="text-charcoal-light dark:text-[#b0a99f] mt-2 max-w-xl">
              Here&apos;s your queue overview and quick actions.
            </p>
          </motion.div>

          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center py-24"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-3 border-terracotta border-t-transparent rounded-full animate-spin" />
                <p className="font-ui text-charcoal-light dark:text-[#b0a99f]">Loading your dashboard…</p>
              </div>
            </motion.div>
          ) : loadError ? (
            <ErrorState onRetry={load} />
          ) : (
            <>
              {/* Stats Overview */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8"
              >
                <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark/50 dark:border-[#3a3632]/50 hover:border-terracotta/30 transition-all duration-300">
                  <CardContent className="p-4">
                    <p className="text-xs font-medium tracking-widest uppercase text-terracotta dark:text-[#d4795e] mb-1">Active Token</p>
                    <p className="font-display text-2xl text-charcoal dark:text-[#e8e4de]">
                      {activeToken?.tokenNumber || "—"}
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark/50 dark:border-[#3a3632]/50 hover:border-sage/30 transition-all duration-300">
                  <CardContent className="p-4">
                    <p className="text-xs font-medium tracking-widest uppercase text-sage-dark dark:text-[#9aaa8a] mb-1">Queue Status</p>
                    <p className="font-display text-2xl text-charcoal dark:text-[#e8e4de]">
                      {queueStatus?.waitingCount ?? 0}
                    </p>
                    <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mt-0.5">people ahead</p>
                  </CardContent>
                </Card>

                <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark/50 dark:border-[#3a3632]/50 hover:border-gold/30 transition-all duration-300">
                  <CardContent className="p-4">
                    <p className="text-xs font-medium tracking-widest uppercase text-gold dark:text-[#c9a84c] mb-1">Est. Wait</p>
                    <p className="font-display text-2xl text-gold dark:text-[#c9a84c]">
                      {activeToken
                        ? activeToken.status === "SERVING"
                          ? "Your turn"
                          : `${activeToken.estimatedWaitMinutes ?? 0} min`
                        : "—"}
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark/50 dark:border-[#3a3632]/50 hover:border-terracotta/30 transition-all duration-300">
                  <CardContent className="p-4">
                    <p className="text-xs font-medium tracking-widest uppercase text-terracotta dark:text-[#d4795e] mb-1">Upcoming</p>
                    <p className="font-display text-2xl text-charcoal dark:text-[#e8e4de]">0</p>
                    <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mt-0.5">bookings</p>
                  </CardContent>
                </Card>
              </motion.div>

              <div className="grid lg:grid-cols-[1fr_380px] gap-8">
                {/* Main Content */}
                <div className="space-y-8">
                  {/* Active Token Card */}
                  {activeToken && (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Card variant="elevated" className="overflow-hidden">
                        <div className="bg-gradient-to-r from-terracotta/10 dark:from-terracotta/15 to-sage/10 dark:to-sage/15 px-6 py-4 border-b border-warm-gray-dark dark:border-[#3a3632]">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium tracking-widest uppercase text-terracotta dark:text-[#d4795e] mb-1">Your current token</p>
                              <p className="font-display text-2xl text-charcoal dark:text-[#e8e4de]">{activeToken.tokenNumber}</p>
                            </div>
                            <Badge
                              variant={
                                activeToken.status === "SERVING" ? "serving" : "waiting"
                              }
                              className="text-sm px-3 py-1"
                            >
                              {activeToken.status === "SERVING" ? "Being served" : "Waiting"}
                            </Badge>
                          </div>
                        </div>
                        <CardContent className="p-6">
                          <div className="grid grid-cols-3 gap-4">
                            <div className="text-center p-4 bg-warm-white dark:bg-[#222019] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                              <p className="text-xs font-medium tracking-widest uppercase text-terracotta dark:text-[#d4795e] mb-1">Service</p>
                              <p className="font-display text-lg text-charcoal dark:text-[#e8e4de]">{activeToken.serviceName}</p>
                            </div>
                            <div className="text-center p-4 bg-warm-white dark:bg-[#222019] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                              <p className="text-xs font-medium tracking-widest uppercase text-sage-dark dark:text-[#9aaa8a] mb-1">Status</p>
                              <p className="font-display text-lg text-charcoal dark:text-[#e8e4de]">
                                {activeToken.status === "SERVING" ? "Being served now" : "Waiting in queue"}
                              </p>
                            </div>
                            <div className="text-center p-4 bg-warm-white dark:bg-[#222019] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                              <p className="text-xs font-medium tracking-widest uppercase text-gold dark:text-[#c9a84c] mb-1">People ahead</p>
                              <p className="font-display text-2xl text-charcoal dark:text-[#e8e4de]">
                                {activeToken.status === "SERVING" ? 0 : activeToken.peopleAhead ?? 0}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* Queue Status */}
                  {queueStatus && (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark/50 dark:border-[#3a3632]/50">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h2 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de]">Queue status</h2>
                            {queueStatus.queueStatus && (
                              <Badge
                                variant={
                                  queueStatus.queueStatus === "Busy" ? "cancelled"
                                  : queueStatus.queueStatus === "Moderate" ? "waiting" : "serving"
                                }
                              >
                                {queueStatus.queueStatus}
                              </Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="text-center p-4 bg-warm-white dark:bg-[#2a2622] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                              <p className="text-xs font-medium tracking-widest uppercase text-charcoal-light dark:text-[#b0a99f] mb-1">Now serving</p>
                              <p className="font-display text-2xl text-sage-dark dark:text-[#9aaa8a]">
                                {queueStatus.currentlyServing && queueStatus.currentlyServing !== "None"
                                  ? queueStatus.currentlyServing
                                  : "—"}
                              </p>
                            </div>
                            <div className="text-center p-4 bg-warm-white dark:bg-[#2a2622] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                              <p className="text-xs font-medium tracking-widest uppercase text-charcoal-light dark:text-[#b0a99f] mb-1">Waiting</p>
                              <p className="font-display text-2xl text-charcoal dark:text-[#e8e4de]">{queueStatus.waitingCount}</p>
                            </div>
                            <div className="text-center p-4 bg-warm-white dark:bg-[#2a2622] rounded-[var(--radius-md)] border border-warm-gray-dark dark:border-[#3a3632]">
                              <p className="text-xs font-medium tracking-widest uppercase text-gold dark:text-[#c9a84c] mb-1">Est. wait</p>
                              <p className="font-display text-2xl text-gold dark:text-[#c9a84c]">{queueStatus.estimatedWaitMinutes}m</p>
                            </div>
                          </div>
                          {queueStatus.nextTokens.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-warm-gray-dark dark:border-[#3a3632]">
                              <p className="text-xs font-medium tracking-widest uppercase text-charcoal-light dark:text-[#b0a99f] mb-2">Next in line</p>
                              <div className="flex gap-2 flex-wrap">
                                {queueStatus.nextTokens.map((t) => (
                                  <span
                                    key={t}
                                    className="px-3 py-1.5 text-sm font-display bg-warm-white dark:bg-[#2a2622] border border-warm-gray-dark dark:border-[#3a3632] rounded-[var(--radius-sm)] transition-colors hover:border-terracotta text-charcoal dark:text-[#e8e4de]"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}

                  {/* Upcoming Bookings */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de]">Upcoming bookings</h2>
                      <Link href="/my-bookings">
                        <Button variant="ghost" size="sm">View all</Button>
                      </Link>
                    </div>
                    <Card className="bg-warm-white dark:bg-[#222019] border-warm-gray-dark dark:border-[#3a3632]">
                      <CardContent className="p-5 text-center py-10">
                        <motion.div
                          initial={{ scale: 0.8 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 300, damping: 20 }}
                          className="inline-block w-14 h-14 rounded-full bg-terracotta/10 dark:bg-terracotta/15 flex items-center justify-center mx-auto mb-4"
                        >
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-terracotta" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                        </motion.div>
                        <h3 className="font-ui font-semibold text-lg text-charcoal dark:text-[#e8e4de] mb-2">No upcoming bookings</h3>
                        <p className="text-charcoal-light dark:text-[#b0a99f] mb-5 max-w-md mx-auto">
                          Reserve your hour in advance and skip the wait. Book ahead for any service.
                        </p>
                        <Link href="/book">
                          <Button size="lg" className="w-full sm:w-auto">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                              <path d="M12 5v14M5 12h14" />
                            </svg>
                            Book a slot
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Available Services */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h2 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de] mb-4">Available services</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {services
                        .filter((s) => s.active)
                        .map((service) => (
                          <Card
                            key={service.id}
                            className="group hover:border-terracotta/30 hover:shadow-[0_4px_16px_rgba(196,93,62,0.08)] transition-all duration-300"
                          >
                            <CardContent className="p-5">
                              <div className="flex items-start justify-between">
                                <div className="relative z-10">
                                  <h3 className="font-ui font-medium text-charcoal dark:text-[#e8e4de] mb-1">{service.serviceName}</h3>
                                  <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">{service.description}</p>
                                </div>
                                <span className="font-display text-2xl text-terracotta/20 group-hover:text-terracotta transition-colors">{service.tokenPrefix}</span>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  </motion.div>
                </div>

                {/* Sidebar */}
                <div className="space-y-5">
                  <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link href="/book" className="block">
                      <Button size="xl" className="w-full group">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2 group-hover:translate-x-1 transition-transform" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                        Book a slot
                      </Button>
                    </Link>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link href="/get-token" className="block">
                      <Button size="xl" className="w-full" variant="secondary">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                        Get a token (walk-in)
                      </Button>
                    </Link>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link href="/my-token" className="block">
                      <Button variant="secondary" size="lg" className="w-full">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                        View my token
                      </Button>
                    </Link>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link href="/my-bookings" className="block">
                      <Button variant="secondary" size="lg" className="w-full">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        My bookings
                      </Button>
                    </Link>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link href="/history" className="block">
                      <Button variant="ghost" size="lg" className="w-full">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        Token history
                      </Button>
                    </Link>
                  </motion.div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default function UserDashboardPage() {
  return (
    <ProtectedRoute requiredRole="USER">
      <DashboardContent />
    </ProtectedRoute>
  );
}