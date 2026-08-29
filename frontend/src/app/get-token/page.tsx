"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { Navbar } from "@/components/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { tokenAPI, serviceAPI, type Service, type Token, type QueueStatus } from "@/lib/api";

function GetTokenContent() {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ tokenNumber: string; position: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeToken, setActiveToken] = useState<Token | null>(null);
  const [estimates, setEstimates] = useState<Record<number, QueueStatus>>({});
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const loadEstimates = (list: Service[]) => {
      Promise.all(
        list.map((s) =>
          tokenAPI
            .getStatus(s.id)
            .then((res) => [s.id, res.data] as const)
            .catch(() => null)
        )
      ).then((entries) => {
        if (!cancelled) {
          setEstimates(
            Object.fromEntries(
              entries.filter((e): e is readonly [number, QueueStatus] => e !== null)
            )
          );
        }
      });
    };

    // A user can hold only one active token; check before offering the form.
    tokenAPI
      .getMy()
      .then((res) => {
        const active = res.data ?? null;
        if (!cancelled) setActiveToken(active && active.id ? active : null);
      })
      .catch(() => {});

    serviceAPI
      .getAll()
      .then((res) => {
        const active = res.data.filter((s) => s.active);
        if (!cancelled) setServices(active);
        loadEstimates(active);
      })
      .catch(() => setError("Failed to load services."))
      .finally(() => setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  const handleCopyToken = async () => {
    if (!success) return;
    try {
      await navigator.clipboard.writeText(success.tokenNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (e.g. insecure context) — ignore silently
    }
  };

  const handleGetToken = async () => {
    if (!selectedService) {
      setError("Please select a service first.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const response = await tokenAPI.create(selectedService);
      setSuccess({
        tokenNumber: response.data.tokenNumber,
        position: 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get token.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <>
        <Navbar />
        <main className="min-h-[calc(100svh-4rem)] flex items-center justify-center px-4 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md text-center"
          >
            <Card variant="elevated">
              <CardContent className="p-10">
                <p className="text-sm font-medium tracking-widest uppercase text-sage-dark dark:text-[#9aaa8a] mb-4">
                  Token created
                </p>
                <p className="token-display text-charcoal dark:text-[#e8e4de] mb-2">
                  {success.tokenNumber}
                </p>
                <button
                  onClick={handleCopyToken}
                  className="text-xs font-ui text-charcoal-light dark:text-[#b0a99f] hover:text-terracotta underline underline-offset-4 transition-colors mb-8 cursor-pointer"
                >
                  {copied ? "Copied!" : "Copy token number"}
                </button>
                <p className="text-charcoal-light dark:text-[#b0a99f] mb-8">
                  You&apos;re in the queue. We&apos;ll notify you when your turn approaches.
                </p>
                <div className="flex flex-col gap-3">
                  <Button
                    onClick={() => router.push("/my-token")}
                    className="w-full"
                    size="lg"
                  >
                    View my token
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => router.push("/dashboard")}
                    className="w-full"
                  >
                    Back to dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </>
    );
  }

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
            <p className="text-sm font-medium tracking-widest uppercase text-terracotta dark:text-[#d4795e] mb-2">
              Get a token
            </p>
            <h1 className="display-lg text-charcoal dark:text-[#e8e4de]">
              Select a service.
            </h1>
          </motion.div>

          {error && (
            <div role="alert" className="mb-6 p-3 bg-terracotta/10 border border-terracotta/20 rounded-[var(--radius-sm)] text-sm text-terracotta max-w-xl">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : activeToken ? (
            <Card className="max-w-xl">
              <CardContent className="p-10 text-center">
                <p className="text-sm font-medium tracking-widest uppercase text-gold dark:text-[#c9a84c] mb-4">
                  Active token
                </p>
                <p className="font-display text-5xl text-charcoal dark:text-[#e8e4de] mb-3">
                  {activeToken.tokenNumber}
                </p>
                <p className="text-charcoal-light dark:text-[#b0a99f] mb-2">
                  You already have an active token for{" "}
                  <span className="text-charcoal dark:text-[#e8e4de]">{activeToken.serviceName}</span>.
                </p>
                <p className="text-sm text-charcoal-light dark:text-[#b0a99f] mb-8">
                  Complete or cancel it before taking a new one.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button onClick={() => router.push("/my-token")} size="lg">
                    View my token
                  </Button>
                  <Link href="/dashboard">
                    <Button variant="secondary" size="lg">
                      Back to dashboard
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mb-10">
                {services.map((service, i) => (
                  <motion.button
                    key={service.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: i * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onClick={() => {
                      setSelectedService(service.id);
                      setError("");
                    }}
                    className={`p-6 text-left border-hairline rounded-[var(--radius-lg)] transition-all duration-200 cursor-pointer ${
                      selectedService === service.id
                        ? "bg-charcoal text-warm-white border-charcoal"
                        : "bg-warm-white dark:bg-[#222019] dark:border-[#3a3632] hover:bg-warm-gray dark:hover:bg-[#2a2622]"
                    }`}
                  >
                    <span
                      className={`font-display text-3xl mb-3 block ${
                        selectedService === service.id
                          ? "text-warm-white/40"
                          : "text-terracotta/30"
                      }`}
                    >
                      {service.tokenPrefix}
                    </span>
                    <h3 className="font-ui font-semibold mb-1 text-charcoal dark:text-[#e8e4de]">
                      {service.serviceName}
                    </h3>
                    <p
                      className={`text-sm ${
                        selectedService === service.id
                          ? "text-warm-white/70"
                          : "text-charcoal-light dark:text-[#b0a99f]"
                      }`}
                    >
                      {service.description}
                    </p>
                    {estimates[service.id] && (
                      <p
                      className={`mt-3 text-xs font-ui ${
                        selectedService === service.id
                          ? "text-warm-white/60"
                          : "text-charcoal-light/80 dark:text-[#b0a99f]/80"
                      }`}
                      >
                        ≈{estimates[service.id].estimatedWaitMinutes}m wait ·{" "}
                        {estimates[service.id].waitingCount} waiting ·{" "}
                        {estimates[service.id].queueStatus ?? "Normal"}
                      </p>
                    )}
                  </motion.button>
                ))}
              </div>

              <Button
                onClick={handleGetToken}
                disabled={!selectedService || submitting}
                size="xl"
              >
                {submitting ? "Generating token..." : "Get token"}
              </Button>
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default function GetTokenPage() {
  return (
    <ProtectedRoute requiredRole="USER">
      <GetTokenContent />
    </ProtectedRoute>
  );
}
