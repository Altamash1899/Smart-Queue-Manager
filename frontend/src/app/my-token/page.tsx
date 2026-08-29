"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/ErrorState";
import { tokenAPI, type Token, type QueueStatus } from "@/lib/api";
import { formatTime } from "@/lib/utils";

function MyTokenContent() {
  const [activeToken, setActiveToken] = useState<Token | null>(null);
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  const loadData = useCallback(async () => {
    try {
      // /tokens/my returns a single active token object, or an empty body when none
      const tokensRes = await tokenAPI.getMy();
      const active = tokensRes.data ?? null;
      setActiveToken(active && active.id ? active : null);

      if (active && active.serviceId) {
        const statusRes = await tokenAPI.getStatus(active.serviceId);
        setQueueStatus(statusRes.data);
      }
      setLoadError(false);
      setLastUpdated(new Date());
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Poll every 10 seconds
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, [loadData]);

  const peopleAhead =
    activeToken?.status === "SERVING" ? 0 : activeToken?.peopleAhead ?? 0;
  const servingNow =
    queueStatus?.currentlyServing && queueStatus.currentlyServing !== "None"
      ? queueStatus.currentlyServing
      : null;

  const handleCancelMyToken = async () => {
    if (!activeToken || !window.confirm(`Cancel token ${activeToken.tokenNumber}? This cannot be undone.`)) {
      return;
    }
    setCancelling(true);
    setActionMessage("");
    try {
      await tokenAPI.cancelMy(activeToken.id);
      await loadData();
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : "Failed to cancel token.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <Navbar />
      <main id="main-content" className="min-h-[calc(100svh-4rem)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-12"
          >
            <p className="text-sm font-medium tracking-widest uppercase text-terracotta mb-2">
              Live status
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">Your token</h1>
              {queueStatus?.queueStatus && activeToken && (
                <Badge
                  variant={
                    queueStatus.queueStatus === "Busy"
                      ? "cancelled"
                      : queueStatus.queueStatus === "Moderate"
                      ? "waiting"
                      : "serving"
                  }
                >
                  {queueStatus.queueStatus}
                </Badge>
              )}
            </div>
            {lastUpdated && !loadError && (
              <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mt-3" aria-live="polite">
                Updated {formatTime(lastUpdated.toISOString())}
              </p>
            )}
          </motion.div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : loadError && !activeToken ? (
            <ErrorState onRetry={loadData} />
          ) : !activeToken ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-charcoal-light dark:text-[#b0a99f] text-lg mb-4">
                  You don&apos;t have an active token.
                </p>
                <a
                  href="/get-token"
                  className="text-terracotta font-medium hover:underline"
                >
                  Get a token →
                </a>
              </CardContent>
            </Card>
          ) : (
            <div className="max-w-2xl">
              {/* Token Display */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <Card variant="elevated">
                  <CardContent className="p-10 text-center">
                    <Badge
                      variant={
                        activeToken.status === "SERVING" ? "serving" : "waiting"
                      }
                      className="mb-6"
                    >
                      {activeToken.status === "SERVING"
                        ? "Your turn now"
                        : "Waiting in queue"}
                    </Badge>
                    <p className="token-display text-charcoal dark:text-[#e8e4de] mb-2">
                      {activeToken.tokenNumber}
                    </p>
                    <p className="text-charcoal-light dark:text-[#b0a99f]">{activeToken.serviceName}</p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Queue Stats */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 grid grid-cols-3 gap-4"
              >
                <Card>
                  <CardContent className="p-5 text-center">
                    <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mb-1">
                      Currently serving
                    </p>
                    <p className="font-display text-3xl text-sage-dark dark:text-[#9aaa8a]" aria-live="polite">
                      {servingNow || "—"}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5 text-center">
                    <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mb-1">
                      People ahead
                    </p>
                    <p className="font-display text-3xl text-charcoal dark:text-[#e8e4de]">
                      {peopleAhead}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5 text-center">
                    <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mb-1">
                      Est. wait
                    </p>
                    <p className="font-display text-3xl text-gold dark:text-[#c9a84c]">
                      {activeToken.status === "SERVING"
                        ? "0m"
                        : `${activeToken.estimatedWaitMinutes ?? 0}m`}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Cancel — only while still waiting (before being called) */}
              {activeToken.status === "WAITING" && (
                <div className="mt-6 text-center">
                  <button
                    onClick={handleCancelMyToken}
                    disabled={cancelling}
                    className="text-sm font-ui text-terracotta hover:text-terracotta/80 underline underline-offset-4 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {cancelling ? "Cancelling..." : "Cancel this token"}
                  </button>
                  {actionMessage && (
                    <p role="alert" className="text-xs text-terracotta mt-2">
                      {actionMessage}
                    </p>
                  )}
                </div>
              )}

              {/* Next Tokens */}
              {queueStatus && queueStatus.nextTokens.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6"
                >
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mb-3">
                        Next in line
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        {queueStatus.nextTokens.slice(0, 5).map((t) => (
                          <span
                            key={t}
                            className={`px-3 py-1 text-sm font-display rounded-[var(--radius-sm)] ${
                              t === activeToken.tokenNumber
                                ? "bg-terracotta text-white"
                                : "bg-warm-gray dark:bg-[#2a2622] text-charcoal dark:text-[#e8e4de]"
                            }`}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default function MyTokenPage() {
  return (
    <ProtectedRoute requiredRole="USER">
      <MyTokenContent />
    </ProtectedRoute>
  );
}
