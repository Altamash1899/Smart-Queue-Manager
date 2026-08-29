"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { adminAPI, type DailyReport } from "@/lib/api";
import { formatDate, formatTime, formatStatus } from "@/lib/utils";
import { ErrorState } from "@/components/ui/ErrorState";

function buildCsv(report: DailyReport): string {
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = [
    ["Token", "Service", "Status", "Created", "Called", "Completed"].map(escape).join(","),
    ...(report.todayTokens ?? []).map((t) =>
      [
        t.tokenNumber,
        t.serviceName,
        formatStatus(t.status),
        `${formatDate(t.createdAt)} ${formatTime(t.createdAt)}`,
        t.calledAt ? `${formatDate(t.calledAt)} ${formatTime(t.calledAt)}` : "",
        t.completedAt ? `${formatDate(t.completedAt)} ${formatTime(t.completedAt)}` : "",
      ]
        .map(escape)
        .join(",")
    ),
  ];
  return rows.join("\n");
}

function downloadCsv(report: DailyReport) {
  const blob = new Blob([buildCsv(report)], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `queue-report-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function DailyReportsContent() {
  const [report, setReport] = useState<DailyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = (silent = false) => {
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
        // Silent refreshes keep showing the last good data
        if (!silent) setLoadError(true);
      })
      .finally(() => {
        if (!silent) setLoading(false);
      });
  };

  useEffect(() => {
    load();
    // Poll every 10s so stats stay live without spinner flicker
    const interval = setInterval(() => load(true), 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = report
    ? [
        { label: "Total generated", value: report.totalTokensToday },
        { label: "Customers served", value: report.customersServed },
        { label: "Still waiting", value: report.pendingTokens },
        { label: "Completed", value: report.completedTokens },
        { label: "Cancelled", value: report.cancelledTokens },
      ]
    : [];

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
              Reports
            </p>
            <div className="flex items-end justify-between gap-4 flex-wrap">
              <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">Today&apos;s summary</h1>
              {report && (report.todayTokens ?? []).length > 0 && (
                <button
                  onClick={() => downloadCsv(report)}
                  className="px-4 py-2 text-sm font-ui font-medium bg-charcoal dark:bg-[#e8e4de] text-warm-white dark:text-[#1a1816] rounded-[var(--radius-sm)] hover:bg-terracotta transition-colors cursor-pointer"
                >
                  Export CSV
                </button>
              )}
            </div>
          </motion.div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : loadError ? (
            <ErrorState onRetry={load} />
          ) : !report ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-charcoal-light dark:text-[#b0a99f] text-lg">
                  No data available for today.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12"
              >
                {stats.map((stat) => (
                  <Card key={stat.label}>
                    <CardContent className="p-5">
                      <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mb-1">
                        {stat.label}
                      </p>
                      <p className="font-display text-3xl text-charcoal dark:text-[#e8e4de]">
                        {stat.value}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </motion.div>

              {/* Token Table */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de] mb-4">
                  All tokens today
                </h2>
                <Card>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-warm-gray-dark dark:border-[#3a3632]">
                          <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                            Token
                          </th>
                          <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                            Service
                          </th>
                          <th className="text-left py-3 px-5 font-medium text-charcoal-light dark:text-[#b0a99f]">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(report.todayTokens ?? []).map((token) => (
                          <tr
                            key={token.id}
                            className="border-b border-warm-gray-dark dark:border-[#3a3632] last:border-b-0 hover:bg-warm-gray/30 dark:hover:bg-[#2a2622]/30 transition-colors"
                          >
                            <td className="py-3 px-5 font-display text-lg text-charcoal dark:text-[#e8e4de]">
                              {token.tokenNumber}
                            </td>
                            <td className="py-3 px-5 text-charcoal-light dark:text-[#b0a99f]">
                              {token.serviceName}
                            </td>
                            <td className="py-3 px-5">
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
                  </div>
                </Card>
              </motion.div>
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default function DailyReportsPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <DailyReportsContent />
    </ProtectedRoute>
  );
}
