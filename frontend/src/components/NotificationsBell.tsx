"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { notificationAPI, type Notification } from "@/lib/api";
import { formatRelativeTime } from "@/lib/utils";

export function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshUnread = useCallback(() => {
    notificationAPI
      .getUnreadCount()
      .then((res) => setUnread(res.data.count))
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshUnread();
    const interval = setInterval(refreshUnread, 20000);
    return () => clearInterval(interval);
  }, [refreshUnread]);

  const togglePanel = async () => {
    if (open) {
      setOpen(false);
      return;
    }
    setLoading(true);
    setOpen(true);
    try {
      const res = await notificationAPI.getAll();
      setItems(res.data);
    } catch {
      // Panel shows empty state
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notification: Notification) => {
    if (notification.isRead) return;
    try {
      await notificationAPI.markAsRead(notification.id);
      setItems((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n))
      );
      setUnread((count) => Math.max(0, count - 1));
    } catch {
      // Leave as unread; will retry on next poll
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnread(0);
    } catch {
      // Leave state; will retry on next poll
    }
  };

  return (
    <div className="relative">
      <button
        onClick={togglePanel}
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
        }
        aria-expanded={open}
        className="relative p-2 text-charcoal dark:text-[#e8e4de] rounded-[var(--radius-sm)] hover:bg-warm-gray dark:hover:bg-[#2a2622] transition-colors cursor-pointer"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 inline-flex items-center justify-center text-[10px] font-medium leading-none bg-terracotta text-white rounded-full">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Click-away layer */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="region"
              aria-label="Notifications"
              className="absolute right-0 top-full mt-2 w-72 sm:w-80 max-w-[calc(100vw-2rem)] z-50 bg-warm-white dark:bg-[#222019] border-hairline dark:border-[#3a3632] rounded-[var(--radius-lg)] overflow-hidden"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-warm-gray-dark dark:border-[#3a3632]">
                <p className="text-sm font-semibold text-charcoal dark:text-[#e8e4de]">
                  Notifications
                </p>
                {unread > 0 ? (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-terracotta hover:underline cursor-pointer"
                  >
                    Mark all read ({unread})
                  </button>
                ) : (
                  <span className="text-xs text-charcoal-light dark:text-[#b0a99f]">All read</span>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-2 border-charcoal dark:border-[#e8e4de] border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : items.length === 0 ? (
                  <p className="text-sm text-charcoal-light dark:text-[#b0a99f] text-center py-8 px-4">
                    No notifications yet.
                  </p>
                ) : (
                  items.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => markAsRead(n)}
                      title={n.isRead ? undefined : "Mark as read"}
                      className={`block w-full text-left px-4 py-3 border-b border-warm-gray-dark dark:border-[#3a3632] last:border-b-0 hover:bg-warm-gray/50 dark:hover:bg-[#2a2622]/50 transition-colors cursor-pointer ${
                        !n.isRead ? "bg-gold/5 dark:bg-[#c9a84c]/5" : ""
                      }`}
                    >
                      <p className="text-sm text-charcoal dark:text-[#e8e4de]">{n.message}</p>
                      <p className="text-xs text-charcoal-light dark:text-[#b0a99f] mt-1" title={new Date(n.createdAt).toLocaleString()}>
                        {formatRelativeTime(n.createdAt)}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
