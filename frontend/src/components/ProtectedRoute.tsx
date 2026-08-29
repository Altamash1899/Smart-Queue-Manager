"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole: "USER" | "ADMIN";
}

export default function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.push(requiredRole === "ADMIN" ? "/admin/login" : "/login");
      return;
    }

    if (requiredRole === "ADMIN" && !isAdmin) {
      router.push("/dashboard");
      return;
    }

    if (requiredRole === "USER" && !isUser) {
      router.push("/admin/dashboard");
      return;
    }
  }, [isAuthenticated, isAdmin, isUser, loading, requiredRole, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;
  if (requiredRole === "ADMIN" && !isAdmin) return null;
  if (requiredRole === "USER" && !isUser) return null;

  return <>{children}</>;
}
