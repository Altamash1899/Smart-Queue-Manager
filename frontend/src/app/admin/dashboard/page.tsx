"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { adminAPI, type DailyReport, type AdminBooking } from "@/lib/api";
import { formatStatus } from "@/lib/utils";
import { ErrorState } from "@/components/ui/ErrorState";
import { useAdminSSE } from "@/hooks/useAdminSSE";

type BookingTab = "all" | "today" | "upcoming" | "past" | "cancelled";

interface Toast {
  id: number;
  message: string;
  booking?: AdminBooking;
}

let toastId = 0;

function AdminDashboardContent() {
  const [report, setReport] = useState<DailyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<BookingTab>("all");

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [browserNotificationPermission, setBrowserNotificationPermission] =
    useState<NotificationPermission>("default");
  const toastContainerRef = useRef<HTMLDivElement>(null);
  const bookingTableRef = useRef<HTMLDivElement>(null);

  const addToast = useCallback((message: string, booking?: AdminBooking) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, booking }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 8000);
  }, []);

  const requestBrowserNotification = useCallback(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") {
      Notification.requestPermission().then(setBrowserNotificationPermission);
    } else {
      setBrowserNotificationPermission(Notification.permission);
    }
  }, []);

  const sendBrowserNotification = useCallback(
    (title: string, body: string, bookingId?: number) => {
      if (!("Notification" in window) || Notification.permission !== "granted") return;
      try {
        const n = new Notification(title, {
          body,
          icon: "/icon.svg",
          tag: `booking-${bookingId}`,
        });
        n.onclick = () => {
          window.focus();
          if (bookingId) scrollToBooking(bookingId);
          n.close();
        };
      } catch {}
    },
    []
  );

  const scrollToBooking = (bookingId: number | null) => {
    if (!bookingId) return;
    setActiveTab("all");
    setTimeout(() => {
      const el = document.getElementById(`booking-${bookingId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("ring-2", "ring-terracotta", "ring-offset-2");
        setTimeout(() => el.classList.remove("ring-2", "ring-terracotta", "ring-offset-2"), 2000);
      }
    }, 200);
  };

  useAdminSSE({
    onBookingCreated: (booking) => {
      setBookings((prev) => [booking, ...prev]);
      const msg = `${booking.userName} booked ${booking.serviceName} — ${booking.date} ${booking.startTime}–${booking.endTime}`;
      addToast(msg, booking);
      sendBrowserNotification("New Booking", msg, booking.id);
    },
    onBookingUpdated: (booking) => {
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? booking : b)));
      addToast(`${booking.userName} rescheduled ${booking.serviceName}`);
    },
    onBookingCancelled: (booking) => {
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? booking : b)));
      addToast(`${booking.userName} cancelled ${booking.serviceName}`);
      sendBrowserNotification("Booking Cancelled", `${booking.userName} cancelled ${booking.serviceName}`, booking.id);
    },
  });

  const loadReport = useCallback(
    (silent = false) => {
      if (!silent) {
        setLoading(true);
        setLoadError(false);
      }
      adminAPI
        .getTodayReport()
        .then((res) => {
          setReport(res.data);
          setLoadError(false);
        })
        .catch(() => {
          if (!silent) setLoadError(true);
        })
        .finally(() => {
          if (!silent) setLoading(false);
        });
    },
    []
  );

  const loadBookings = useCallback(
    (tab: BookingTab) => {
      setBookingsLoading(true);
      const params: { filter?: string; status?: string } = {};
      if (tab === "today") params.filter = "today";
      else if (tab === "upcoming") params.filter = "upcoming";
      else if (tab === "past") params.filter = "past";
      else if (tab === "cancelled") params.status = "CANCELLED";

      adminAPI
        .getAllBookings(Object.keys(params).length ? params : undefined)
        .then((res) => setBookings(res.data))
        .catch(() => {})
        .finally(() => setBookingsLoading(false));
    },
    []
  );

  useEffect(() => {
    loadReport();
    loadBookings("all");
    requestBrowserNotification();
    const interval = setInterval(() => loadReport(true), 15000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadBookings(activeTab);
  }, [activeTab, loadBookings]);

  const stats = report
    ? [
        { label: "Total today", value: report.totalTokensToday, color: "text-charcoal dark:text-[#e8e4de]" },
        { label: "Served", value: report.customersServed, color: "text-sage-dark dark:text-[#9aaa8a]" },
        { label: "Waiting", value: report.pendingTokens, color: "text-gold dark:text-[#c9a84c]" },
        { label: "Completed", value: report.completedTokens, color: "text-charcoal dark:text-[#e8e4de]" },
        { label: "Cancelled", value: report.cancelledTokens, color: "text-terracotta dark:text-[#d4795e]" },
      ]
    : [];

  const tabs: { key: BookingTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "today", label: "Today" },
    { key: "upcoming", label: "Upcoming" },
    { key: "past", label: "Past" },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <>
      <Navbar />
      <main id="main-content" className="min-h-[calc(100svh-4rem)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8"
          >
            <div>
              <p className="text-sm font-medium tracking-widest uppercase text-terracotta mb-2">
                Admin
              </p>
              <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">Dashboard</h1>
            </div>
          </motion.div>

          {/* Toasts */}
          <div ref={toastContainerRef} className="fixed top-20 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
            <AnimatePresence>
              {toasts.map((toast) => (
                <motion.div
                  key={toast.id}
                  initial={{ opacity: 0, x: 80, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 80, scale: 0.95 }}
                    className="bg-warm-white dark:bg-[#222019] border border-warm-gray-dark dark:border-[#3a3632] rounded-[var(--radius-lg)] shadow-xl p-4 cursor-pointer hover:border-terracotta transition-colors"
                  onClick={() => {
                    if (toast.booking) scrollToBooking(toast.booking.id);
                    setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-terracotta/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-terracotta">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-charcoal dark:text-[#e8e4de] leading-snug">{toast.message}</p>
                      <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mt-1">Just now</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                      }}
                      className="text-charcoal-light dark:text-[#b0a99f] hover:text-charcoal dark:hover:text-[#e8e4de] p-0.5"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : loadError ? (
            <ErrorState onRetry={() => loadReport()} />
          ) : (
            <>
              {/* Stats Grid */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12"
              >
                {stats.map((stat) => (
                  <Card key={stat.label}>
                    <CardContent className="p-5">
                      <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mb-1">{stat.label}</p>
                      <p className={`font-display text-3xl ${stat.color}`}>{stat.value}</p>
                    </CardContent>
                  </Card>
                ))}
              </motion.div>

              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="grid sm:grid-cols-3 gap-4 mb-12"
              >
                <Link href="/admin/queue" className="block">
                  <Card className="hover:bg-warm-gray dark:hover:bg-[#2a2622] transition-colors">
                    <CardContent className="p-6">
                      <h3 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de] mb-1">Queue control</h3>
                      <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">Call next, complete, or cancel tokens</p>
                    </CardContent>
                  </Card>
                </Link>
                <Link href="/admin/services" className="block">
                  <Card className="hover:bg-warm-gray dark:hover:bg-[#2a2622] transition-colors">
                    <CardContent className="p-6">
                      <h3 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de] mb-1">Manage services</h3>
                      <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">Add, edit, or remove queue services</p>
                    </CardContent>
                  </Card>
                </Link>
                <Link href="/admin/reports" className="block">
                  <Card className="hover:bg-warm-gray dark:hover:bg-[#2a2622] transition-colors">
                    <CardContent className="p-6">
                      <h3 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de] mb-1">Daily reports</h3>
                      <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">View today&apos;s queue statistics</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>

              {/* Bookings Section */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                ref={bookingTableRef}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de]">Bookings</h2>
                  <div className="flex items-center gap-1 bg-warm-gray dark:bg-[#2a2622] rounded-[var(--radius-sm)] p-0.5 overflow-x-auto">
                    {tabs.map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={cn(
                          "px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] transition-all",
                          activeTab === tab.key
                            ? "bg-charcoal dark:bg-[#e8e4de] text-warm-white dark:text-[#1a1816] shadow-sm"
                            : "text-charcoal-light dark:text-[#b0a99f] hover:text-charcoal dark:hover:text-[#e8e4de]"
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Card>
                  {bookingsLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="w-6 h-6 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="py-12 text-center text-sm text-charcoal-light dark:text-[#b0a99f]">
                      No bookings found
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-warm-gray-dark dark:border-[#3a3632]">
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Customer</th>
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Service</th>
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Date</th>
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Time</th>
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Status</th>
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Booked</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bookings.slice(0, 50).map((booking) => (
                            <tr
                              key={booking.id}
                              id={`booking-${booking.id}`}
                              className="border-b border-warm-gray-dark dark:border-[#3a3632] last:border-b-0 transition-colors duration-500"
                            >
                              <td className="py-3 px-5">
                                <div>
                                  <p className="font-medium text-charcoal dark:text-[#e8e4de]">{booking.userName}</p>
                                  <p className="text-xs text-charcoal-light dark:text-[#b0a99f] truncate max-w-[180px]">{booking.userEmail}</p>
                                </div>
                              </td>
                              <td className="py-3 px-5 text-charcoal dark:text-[#e8e4de]">{booking.serviceName}</td>
                              <td className="py-3 px-5 text-charcoal dark:text-[#e8e4de]">
                                {new Date(booking.date + "T00:00:00").toLocaleDateString("en-US", {
                                  weekday: "short",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </td>
                              <td className="py-3 px-5 text-charcoal dark:text-[#e8e4de]">
                                {booking.startTime} – {booking.endTime}
                              </td>
                              <td className="py-3 px-5">
                                <Badge
                                  variant={
                                    booking.status === "CONFIRMED"
                                      ? "completed"
                                      : "cancelled"
                                  }
                                >
                                  {booking.status === "CONFIRMED" ? "Confirmed" : "Cancelled"}
                                </Badge>
                              </td>
                              <td className="py-3 px-5 text-xs text-charcoal-light dark:text-[#b0a99f]">
                                {new Date(booking.createdAt).toLocaleString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "numeric",
                                  minute: "2-digit",
                                  timeZone: "Asia/Kolkata",
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </motion.div>

              {/* Today's Tokens */}
              {report && (report.todayTokens ?? []).length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-12"
                >
                  <h2 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de] mb-4">Today&apos;s tokens</h2>
                  <Card>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-warm-gray-dark dark:border-[#3a3632]">
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Token</th>
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Service</th>
                            <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(report.todayTokens ?? []).slice(0, 10).map((token) => (
                            <tr key={token.id} className="border-b border-warm-gray-dark dark:border-[#3a3632] last:border-b-0">
                              <td className="py-3 px-5 font-display text-lg text-charcoal dark:text-[#e8e4de]">{token.tokenNumber}</td>
                              <td className="py-3 px-5 text-charcoal-light dark:text-[#b0a99f]">{token.serviceName}</td>
                              <td className="py-3 px-5">
                                <Badge
                                  variant={
                                    token.status.toLowerCase() as "waiting" | "serving" | "completed" | "cancelled"
                                  }
                                >
                                  {formatStatus(token.status)}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </motion.div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
