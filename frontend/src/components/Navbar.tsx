"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationsBell } from "@/components/NotificationsBell";
import { AdminNotificationBell } from "@/components/AdminNotificationBell";
import { cn } from "@/lib/utils";

const NAV_LINKS = {
  public: [
    { href: "/", label: "Home" },
    { href: "/login", label: "Sign In" },
    { href: "/register", label: "Create Account" },
  ],
  user: [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/get-token", label: "Get Token" },
    { href: "/book", label: "Book Ahead" },
    { href: "/my-bookings", label: "My Bookings" },
    { href: "/my-token", label: "My Token" },
    { href: "/history", label: "History" },
  ],
  admin: [
    { href: "/admin/dashboard", label: "Dashboard" },
    { href: "/admin/queue", label: "Queue" },
    { href: "/admin/services", label: "Services" },
    { href: "/admin/reports", label: "Reports" },
  ],
};

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, isUser, logout } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // During SSR/initial render, show public links to avoid hydration mismatch
  const links = !mounted
    ? NAV_LINKS.public
    : isAdmin
      ? NAV_LINKS.admin
      : isAuthenticated
        ? NAV_LINKS.user
        : NAV_LINKS.public;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-warm-white/90 dark:bg-[#1a1816]/90 backdrop-blur-sm border-b border-warm-gray-dark dark:border-[#3a3632]">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-display text-xl text-charcoal dark:text-[#e8e4de] tracking-tight hover:text-terracotta transition-colors"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-terracotta text-warm-white shadow-[0_2px_8px_rgba(196,93,62,0.25)]" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="13.5" width="11" height="5.5" rx="1.8" fill="currentColor" opacity="0.92"/>
                <rect x="5" y="9.5" width="11" height="5.5" rx="1.8" fill="currentColor"/>
                <path d="M8.2 7.2 L11 10.2 L15.8 5.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            Smart Queue
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2 text-sm font-medium rounded-[var(--radius-sm)] transition-colors",
                  pathname === link.href
                    ? "text-charcoal bg-warm-gray dark:text-[#e8e4de] dark:bg-[#2a2622]"
                    : "text-charcoal-light hover:text-charcoal hover:bg-warm-gray/50 dark:text-[#b0a99f] dark:hover:text-[#e8e4de] dark:hover:bg-[#2a2622]/50"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="ml-2 pl-2 border-l border-warm-gray-dark dark:border-[#3a3632] flex items-center gap-2">
              <ThemeToggle />
              {isAuthenticated && isAdmin && <AdminNotificationBell />}
              {isAuthenticated && isUser && <NotificationsBell />}
              {isAuthenticated && (
                <>
                  <span className="text-xs text-charcoal-light dark:text-[#b0a99f] truncate max-w-[120px]">
                    {user?.name}
                  </span>
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    Sign Out
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Mobile Toggle */}
          <div className="md:hidden flex items-center gap-1">
            {mounted && <ThemeToggle />}
            {mounted && isAdmin && <AdminNotificationBell />}
            {mounted && isUser && <NotificationsBell />}
            <button
              className="p-2 text-charcoal dark:text-[#e8e4de]"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                {mobileOpen ? (
                  <path d="M4 4l12 12M4 16L16 4" />
                ) : (
                  <path d="M3 5h14M3 10h14M3 15h14" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-b border-warm-gray-dark dark:border-[#3a3632] bg-warm-white dark:bg-[#1a1816]"
          >
            <div className="px-4 py-4 space-y-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                    className={cn(
                      "block px-3 py-2 text-sm font-medium rounded-[var(--radius-sm)] transition-colors",
                      pathname === link.href
                        ? "text-charcoal dark:text-[#e8e4de] bg-warm-gray dark:bg-[#2a2622]"
                        : "text-charcoal-light dark:text-[#b0a99f] hover:text-charcoal dark:hover:text-[#e8e4de] hover:bg-warm-gray/50 dark:hover:bg-[#2a2622]/50"
                    )}
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated && (
                <div className="pt-2 mt-2 border-t border-warm-gray-dark dark:border-[#3a3632]">
                  <p className="px-3 py-1 text-xs text-charcoal-light dark:text-[#b0a99f]">
                    Signed in as {user?.name}
                  </p>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-3 py-2 text-sm font-medium text-terracotta rounded-[var(--radius-sm)] hover:bg-terracotta/10 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
