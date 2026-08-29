"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import type { AdminBooking } from "@/lib/api";

interface UseAdminSSEOptions {
  onBookingCreated?: (booking: AdminBooking) => void;
  onBookingUpdated?: (booking: AdminBooking) => void;
  onBookingCancelled?: (booking: AdminBooking) => void;
}

export function useAdminSSE(options: UseAdminSSEOptions = {}) {
  const [connected, setConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const token = typeof window !== "undefined" ? sessionStorage.getItem("token") : null;
    if (!token) return;

    const url = `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api"}/admin/sse/bookings?token=${token}`;
    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.onopen = () => {
      setConnected(true);
      reconnectAttempts.current = 0;
    };

    es.addEventListener("booking-created", (e) => {
      try {
        const booking = JSON.parse(e.data);
        optionsRef.current.onBookingCreated?.(booking);
      } catch {}
    });

    es.addEventListener("booking-updated", (e) => {
      try {
        const booking = JSON.parse(e.data);
        optionsRef.current.onBookingUpdated?.(booking);
      } catch {}
    });

    es.addEventListener("booking-cancelled", (e) => {
      try {
        const booking = JSON.parse(e.data);
        optionsRef.current.onBookingCancelled?.(booking);
      } catch {}
    });

    es.onerror = () => {
      setConnected(false);
      es.close();
      eventSourceRef.current = null;

      const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
      reconnectAttempts.current++;
      reconnectTimeoutRef.current = setTimeout(connect, delay);
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      eventSourceRef.current?.close();
    };
  }, [connect]);

  return { connected };
}
