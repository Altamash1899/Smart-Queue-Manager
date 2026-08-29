import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = sessionStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url: string = error.config?.url || "";
    const isAuthCall = url.startsWith("/auth/");

    // A 401 while holding a session token means it expired or was revoked:
    // reset the session and send the user back to the right login page.
    // (401s from the login/register calls themselves are shown inline instead.)
    const hadSession =
      typeof window !== "undefined" && !!sessionStorage.getItem("token");
    if (status === 401 && !isAuthCall && hadSession) {
      let role: string | null = null;
      try {
        role = JSON.parse(sessionStorage.getItem("user") || "null")?.role ?? null;
      } catch {
        role = null;
      }
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      window.location.assign(role === "ADMIN" ? "/admin/login" : "/login");
    }

    const message =
      error.response?.data?.message || "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export default api;

// ─── Typed API Endpoints ───

export interface AuthResponse {
  token: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

export interface Service {
  id: number;
  serviceName: string;
  description: string;
  active: boolean;
  tokenPrefix: string;
  avgServiceMinutes: number;
}

export interface Token {
  id: number;
  tokenNumber: string;
  serviceName: string;
  status: "WAITING" | "SERVING" | "COMPLETED" | "CANCELLED";
  createdAt: string;
  calledAt: string | null;
  completedAt: string | null;
  serviceId?: number;
  peopleAhead?: number;
  estimatedWaitMinutes?: number;
  currentlyServing?: string | null;
}

export interface QueueStatus {
  serviceId?: number;
  serviceName?: string;
  currentlyServing: string | null;
  nextTokens: string[];
  waitingCount: number;
  completedCount?: number;
  estimatedWaitMinutes: number;
  queueStatus?: "Normal" | "Moderate" | "Busy";
}

export interface AdminQueue {
  currentlyServing: string | null;
  servingStatus: Token["status"] | null;
  servingTokenId: number | null;
  waitingTokens: Token[];
  totalWaiting: number;
}

export interface DailyReport {
  totalTokensToday: number;
  customersServed: number;
  pendingTokens: number;
  completedTokens: number;
  cancelledTokens: number;
  todayTokens: Token[];
}

export interface Notification {
  id: number;
  message: string;
  isRead: boolean;
  createdAt: string;
  tokenNumber: string | null;
}

// ─── Booking Types ───

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface Booking {
  id: number;
  serviceId: number;
  serviceName: string;
  date: string;           // yyyy-MM-dd
  startTime: string;      // HH:mm
  endTime: string;        // HH:mm
  status: BookingStatus;
  createdAt: string;
  cancellable: boolean;
  reschedulable: boolean;
}

export interface SlotInfo {
  start: string;          // HH:mm
  end: string;            // HH:mm
  booked: boolean;
  available: boolean;
}

export interface DayAvailability {
  date: string;           // yyyy-MM-dd
  serviceName: string;
  slots: SlotInfo[];
  minDate: string;
  maxDate: string;
}

export interface BookingRequest {
  serviceId: number;
  date: string;
  startTime: string;
}

export interface RescheduleRequest {
  date: string;
  startTime: string;
}

export const bookingAPI = {
  getAvailability: (serviceId: number, date: string) =>
    api.get<DayAvailability>("/bookings/availability", { params: { serviceId, date } }),

  create: (data: BookingRequest) =>
    api.post<Booking>("/bookings", data),

  getUpcoming: () => api.get<Booking[]>("/bookings/upcoming"),

  getPast: () => api.get<Booking[]>("/bookings/past"),

  cancel: (id: number) => api.put<Booking>(`/bookings/${id}/cancel`),

  reschedule: (id: number, data: RescheduleRequest) =>
    api.put<Booking>(`/bookings/${id}/reschedule`, data),
};

export const authAPI = {
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }) => api.post<AuthResponse>("/auth/register", data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>("/auth/login", data),
};

export const serviceAPI = {
  getAll: (includeInactive = false) =>
    api.get<Service[]>("/services", { params: { includeInactive } }),

  create: (data: {
    serviceName: string;
    description: string;
    tokenPrefix: string;
    avgServiceMinutes?: number;
  }) => api.post<Service>("/services", data),

  update: (
    id: number,
    data: Partial<Service> & { avgServiceMinutes?: number }
  ) => api.put<Service>(`/services/${id}`, data),

  delete: (id: number) => api.delete(`/services/${id}`),
};

export const tokenAPI = {
  create: (serviceId: number) =>
    api.post<Token>("/tokens", { serviceId }),

  getMy: () => api.get<Token | null>("/tokens/my"),

  getHistory: () => api.get<Token[]>("/tokens/history"),

  getById: (id: number) => api.get<Token>(`/tokens/${id}`),

  getStatus: (serviceId?: number) =>
    api.get<QueueStatus>("/tokens/status", { params: { serviceId } }),

  cancelMy: (id: number) => api.put<Token>(`/tokens/${id}/cancel`),
};

export const adminAPI = {
  getQueue: (serviceId?: number) =>
    api.get<AdminQueue>("/admin/queue", { params: { serviceId } }),

  callNext: (serviceId: number) =>
    api.post<Token>("/admin/queue/next", null, { params: { serviceId } }),

  completeToken: (id: number) =>
    api.put<Token>(`/admin/tokens/${id}/complete`),

  cancelToken: (id: number) =>
    api.put<Token>(`/admin/tokens/${id}/cancel`),

  getTodayReport: () => api.get<DailyReport>("/admin/reports/today"),

  getAllBookings: (params?: { status?: string; filter?: string }) =>
    api.get<AdminBooking[]>("/admin/bookings", { params }),
};

export interface AdminBooking {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  serviceId: number;
  serviceName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: "CONFIRMED" | "CANCELLED";
  createdAt: string;
  cancellable: boolean;
  reschedulable: boolean;
}

export interface AdminNotification {
  id: number;
  message: string;
  type: string;
  bookingId: number | null;
  isRead: boolean;
  createdAt: string;
}

export const adminNotificationAPI = {
  getAll: () => api.get<AdminNotification[]>("/admin/notifications"),
  getUnreadCount: () => api.get<{ count: number }>("/admin/notifications/unread-count"),
  markAsRead: (id: number) => api.put(`/admin/notifications/${id}/read`),
  markAllAsRead: () => api.put<{ marked: number }>("/admin/notifications/read-all"),
};

export const notificationAPI = {
  getAll: () => api.get<Notification[]>("/notifications"),

  getUnreadCount: () => api.get<{ count: number }>("/notifications/unread-count"),

  markAsRead: (id: number) => api.put<Notification>(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.put<{ marked: number }>("/notifications/read-all"),
};
