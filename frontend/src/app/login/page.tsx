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

export default function LoginPage() {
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
      router.push(role === "ADMIN" ? "/admin/dashboard" : "/dashboard");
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
              <h1 className="display-md text-charcoal dark:text-[#e8e4de] text-center mb-2">
                Welcome back
              </h1>
              <p className="text-center text-charcoal-light dark:text-[#b0a99f] mb-8">
                Sign in to manage your queue tokens.
              </p>

              {error && (
                <div role="alert" className="mb-6 p-3 bg-terracotta/10 border border-terracotta/20 rounded-[var(--radius-sm)] text-sm text-terracotta">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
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
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-charcoal-light dark:text-[#b0a99f]">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="text-terracotta font-medium hover:underline"
                >
                  Create one
                </Link>
              </div>

              <div className="mt-4 text-center">
                <Link
                  href="/admin/login"
                  className="text-xs text-charcoal-light dark:text-[#b0a99f] hover:text-charcoal dark:hover:text-[#e8e4de] transition-colors"
                >
                  Admin sign in →
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </>
  );
}
