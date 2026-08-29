"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { adminAPI, serviceAPI, type AdminQueue, type Service } from "@/lib/api";
import { formatTime } from "@/lib/utils";

function QueueManagementContent() {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [queue, setQueue] = useState<AdminQueue | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadQueue = useCallback(async () => {
    if (!selectedService) return;
    try {
      const res = await adminAPI.getQueue(selectedService);
      setQueue(res.data);
      setLastUpdated(new Date());
    } catch {
      setQueue(null);
    }
  }, [selectedService]);

  useEffect(() => {
    serviceAPI
      .getAll()
      .then((res) => {
        const active = res.data.filter((s) => s.active);
        setServices(active);
        if (active.length > 0) setSelectedService(active[0].id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadQueue();
    const interval = setInterval(loadQueue, 5000);
    return () => clearInterval(interval);
  }, [loadQueue]);

  const handleCallNext = async () => {
    if (!selectedService) return;
    setActionLoading(true);
    setMessage("");
    try {
      const res = await adminAPI.callNext(selectedService);
      setMessage(`Now serving: ${res.data.tokenNumber}`);
      await loadQueue();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to call next.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async (id: number | null) => {
    if (!id) return;
    setActionLoading(true);
    setMessage("");
    try {
      await adminAPI.completeToken(id);
      setMessage("Token completed.");
      await loadQueue();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to complete.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async (id: number | null) => {
    if (!id) return;
    setActionLoading(true);
    setMessage("");
    try {
      await adminAPI.cancelToken(id);
      setMessage("Token cancelled.");
      await loadQueue();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to cancel.");
    } finally {
      setActionLoading(false);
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
              Queue control
            </p>
            <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">Manage queue</h1>
            {lastUpdated && (
              <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mt-3" aria-live="polite">
                Updated {formatTime(lastUpdated.toISOString())}
              </p>
            )}
          </motion.div>

          {message && (
            <div className="mb-6 p-3 bg-sage/10 dark:bg-sage/15 border border-sage/20 dark:border-sage/30 rounded-[var(--radius-sm)] text-sm text-sage-dark max-w-xl">
              {message}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* Service Tabs */}
              <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
                {services.map((service) => (
                  <button
                    key={service.id}
                    onClick={() => {
                      setSelectedService(service.id);
                      setMessage("");
                    }}
                    className={`px-4 py-2 text-sm font-medium rounded-[var(--radius-sm)] whitespace-nowrap transition-colors cursor-pointer ${
                      selectedService === service.id
                        ? "bg-charcoal dark:bg-[#e8e4de] text-warm-white dark:text-[#1a1816]"
                        : "bg-warm-gray dark:bg-[#2a2622] text-charcoal-light dark:text-[#b0a99f] hover:bg-warm-gray-dark dark:hover:bg-[#3a3632]"
                    }`}
                  >
                    {service.serviceName}
                  </button>
                ))}
              </div>

              {queue && (
                <div className="grid lg:grid-cols-[1fr_340px] gap-8">
                  {/* Current Serving */}
                  <div>
                    {(() => {
                      const servingId = queue.servingTokenId;
                      const hasServing = !!servingId && queue.currentlyServing !== "None";
                      return hasServing ? (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <Card variant="elevated">
                            <CardContent className="p-8">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <p className="text-sm text-charcoal-light dark:text-[#b0a99f] mb-1">
                                    Currently serving
                                  </p>
                                  <p className="token-display text-charcoal dark:text-[#e8e4de]">
                                    {queue.currentlyServing}
                                  </p>
                                </div>
                                <Badge variant="serving">Serving</Badge>
                              </div>
                              {/* Cancellation is only possible before a token is
                                  called — once SERVING it must be completed. */}
                              <div className="flex gap-3 mt-6">
                                <Button
                                  variant="success"
                                  onClick={() => handleComplete(servingId)}
                                  disabled={actionLoading}
                                >
                                  Mark complete
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ) : (
                        <Card>
                          <CardContent className="p-8 text-center">
                            <p className="text-charcoal-light dark:text-[#b0a99f] text-lg mb-4">
                              No token being served.
                            </p>
                            <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">
                              Click &ldquo;Call next&rdquo; to serve the next waiting token.
                            </p>
                          </CardContent>
                        </Card>
                      );
                    })()}
                  </div>

                  {/* Sidebar */}
                  <div className="space-y-4">
                    <Button
                      onClick={handleCallNext}
                      disabled={actionLoading || queue.waitingTokens.length === 0}
                      size="xl"
                      className="w-full"
                    >
                      {actionLoading ? "Calling..." : "Call next"}
                    </Button>

                    {queue.waitingTokens.length > 0 && (
                      <Card>
                        <CardContent className="p-5">
                          <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mb-3">
                            Waiting ({queue.waitingTokens.length})
                          </p>
                          <div className="space-y-2">
                            {queue.waitingTokens.map((token, i) => (
                              <div
                                key={token.id}
                                className="flex items-center justify-between py-2 px-3 bg-warm-gray dark:bg-[#2a2622] rounded-[var(--radius-sm)]"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="text-xs text-charcoal-light dark:text-[#b0a99f] w-5">
                                    {i + 1}
                                  </span>
                                  <span className="font-display text-lg text-charcoal dark:text-[#e8e4de]">
                                    {token.tokenNumber}
                                  </span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleCancel(token.id)}
                                  disabled={actionLoading}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {queue.waitingTokens.length === 0 && !queue.servingTokenId && (
                      <p className="text-sm text-charcoal-light dark:text-[#b0a99f] text-center py-4">
                        Queue is empty.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default function QueueManagementPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <QueueManagementContent />
    </ProtectedRoute>
  );
}
