"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { tokenAPI, type Token } from "@/lib/api";
import { formatDate, formatTime, formatStatus } from "@/lib/utils";
import { ErrorState } from "@/components/ui/ErrorState";

const STATUS_FILTERS = ["ALL", "WAITING", "SERVING", "COMPLETED", "CANCELLED"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

function HistoryContent() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<StatusFilter>("ALL");

  const filtered =
    filter === "ALL" ? tokens : tokens.filter((t) => t.status === filter);

  const load = () => {
    setLoading(true);
    setLoadError(false);
    tokenAPI
      .getHistory()
      .then((res) => setTokens(res.data))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
              Past tokens
            </p>
            <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">Token history</h1>
          </motion.div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : loadError ? (
            <ErrorState onRetry={load} />
          ) : tokens.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-charcoal-light dark:text-[#b0a99f] text-lg">
                  No tokens yet. Get your first one.
                </p>
              </CardContent>
            </Card>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Status filter chips */}
              <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                {STATUS_FILTERS.map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-4 py-2 text-sm font-medium rounded-[var(--radius-sm)] whitespace-nowrap transition-colors cursor-pointer ${
                      filter === status
                        ? "bg-charcoal dark:bg-[#e8e4de] text-warm-white dark:text-[#1a1816]"
                        : "bg-warm-gray dark:bg-[#2a2622] text-charcoal-light dark:text-[#b0a99f] hover:bg-warm-gray-dark dark:hover:bg-[#3a3632]"
                    }`}
                  >
                    {status === "ALL" ? "All" : formatStatus(status)}
                  </button>
                ))}
              </div>

              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm" role="table">
                    <thead>
                      <tr className="border-b border-warm-gray-dark dark:border-[#3a3632]">
                        <th scope="col" className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Token
                        </th>
                        <th scope="col" className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Service
                        </th>
                        <th scope="col" className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Date
                        </th>
                        <th scope="col" className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Time
                        </th>
                        <th scope="col" className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((token) => (
                        <tr
                          key={token.id}
                          className="border-b border-warm-gray-dark dark:border-[#3a3632] last:border-b-0 hover:bg-warm-gray/30 dark:hover:bg-[#2a2622]/30 transition-colors"
                        >
                          <td className="py-4 px-5 font-display text-lg text-charcoal dark:text-[#e8e4de]">
                            {token.tokenNumber}
                          </td>
                          <td className="py-4 px-5 text-charcoal dark:text-[#e8e4de]">
                            {token.serviceName}
                          </td>
                          <td className="py-4 px-5 text-charcoal-light dark:text-[#b0a99f]">
                            {formatDate(token.createdAt)}
                          </td>
                          <td className="py-4 px-5 text-charcoal-light dark:text-[#b0a99f]">
                            {formatTime(token.createdAt)}
                          </td>
                          <td className="py-4 px-5">
                            <Badge
                              variant={
                                token.status.toLowerCase() as
                                  | "waiting"
                                  | "serving"
                                  | "completed"
                                  | "cancelled"
                              }
                            >
                              {formatStatus(token.status)}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filtered.length === 0 && (
                    <p className="text-center text-charcoal-light dark:text-[#b0a99f] py-10">
                      No tokens with this status.
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </main>
    </>
  );
}

export default function TokenHistoryPage() {
  return (
    <ProtectedRoute requiredRole="USER">
      <HistoryContent />
    </ProtectedRoute>
  );
}
