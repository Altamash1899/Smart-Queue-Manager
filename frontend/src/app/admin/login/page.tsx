"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, loading } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      const { role } = await login(email, password);
      if (role !== "ADMIN") {
        setError("This account does not have admin access.");
        return;
      }
      router.push("/admin/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    }
  };

  return (
    <>
      <Navbar />
      <main id="main-content" className="min-h-[calc(100svh-4rem)] flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <Card>
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <span className="inline-block px-3 py-1 text-xs font-medium tracking-wider uppercase bg-charcoal dark:bg-[#e8e4de] text-warm-white dark:text-[#1a1816] rounded-[var(--radius-sm)] mb-4">
                  Admin
                </span>
                <h1 className="display-md text-charcoal dark:text-[#e8e4de] mb-2">
                  Admin sign in
                </h1>
                <p className="text-charcoal-light dark:text-[#b0a99f]">
                  Access the queue management dashboard.
                </p>
              </div>

              {error && (
                <div role="alert" className="mb-6 p-3 bg-terracotta/10 border border-terracotta/20 rounded-[var(--radius-sm)] text-sm text-terracotta">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                  label="Admin Email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Admin sign in"}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  href="/login"
                  className="text-xs text-charcoal-light dark:text-[#b0a99f] hover:text-charcoal dark:hover:text-[#e8e4de] transition-colors"
                >
                  ← Back to user sign in
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </>
  );
}
