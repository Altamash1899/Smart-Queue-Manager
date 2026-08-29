# Smart Queue Manager

A complete full-stack digital queue management system built with **Next.js**, **Spring Boot**, and **MySQL**. Customers register, take a digital token for a service, monitor the queue live, and receive in-app notifications. Administrators manage services, call/complete/cancel tokens, and view daily reports.

This is a college-level (BSc IT) project: simple, clean, and every feature is functional and persisted in MySQL — no fake data, no hard-coded tokens.

---

## 1. Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | Next.js 15 (App Router), React 19, Tailwind CSS v4, TypeScript, Motion, GSAP, Lenis, Radix UI |
| Backend    | Java 17+, Spring Boot 3.2, Spring MVC (REST), Spring Security, Spring Data JPA, Maven |
| Security   | JWT (jjwt) + BCrypt password hashing            |
| Database   | MySQL 8+                                        |

### Design System

| Aspect       | Choice                                                |
| ------------ | ----------------------------------------------------- |
| UI font      | Cabinet Grotesk (Fontshare, self-hosted via `next/font/local`) |
| Display font | Instrument Serif (Google Fonts via `next/font/google`) |
| Palette      | Terracotta `#C45D3E`, Sage `#7A8B6F`, Charcoal `#2D2A26`, Warm White `#F5F2ED`, Gold `#B8956A` |
| Animations   | Motion (page transitions, micro-interactions), GSAP ScrollTrigger (hero pin, section reveal), Lenis smooth scroll |
| Borders      | Hairline 1px borders (no soft shadows), radius variation (4-6px small, 16-24px large panels) |
| Accessibility | Skip-to-content link, ARIA labels/roles/live regions, keyboard navigation, `prefers-reduced-motion` respected |

---

## 2. Features

**User module**
- Registration (Full Name, Email, Password, Phone) with duplicate-email prevention
- Login / logout (JWT session), role-based route protection

**Customer flow**
- Select a service (General Enquiry, Cash Counter, Customer Service, Document Service)
- Get a digital token (e.g. `A023`) — generated automatically, unique per service per day
- One active token per user — a second token is rejected while one is active
- Live queue status: currently serving, next tokens, people ahead, estimated wait
- In-app notifications: token created, "coming soon", queue delayed, completed, cancelled

**Admin flow**
- Separate admin login (credentials stored in DB, BCrypt-hashed, never hard-coded in frontend)
- Dashboard statistics for today: total, waiting, currently serving, completed, cancelled
- Queue control: call next (FIFO), complete current, cancel tokens
- Service management: add / edit / delete (deactivate) services
- Daily reports: totals + table of today's tokens

**Queue engine**
- FIFO: first token generated → first served
- Only one SERVING token per service at a time; calling next auto-completes the previous one
- Only WAITING tokens can be called; completed/cancelled tokens are terminal
- Estimated wait = people ahead × average service time (configurable, default 5 min)
- All queue data comes from MySQL; the frontend polls the REST APIs (5 s)

---

## 3. Project Structure

```text
smart-queue-manager/
│
├── frontend/                          # Next.js App Router
│   ├── src/
│   │   ├── app/                       # App Router pages
│   │   │   ├── page.tsx               # Home (GSAP hero, editorial layout)
│   │   │   ├── layout.tsx             # Root layout (fonts, providers, noise overlay)
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── dashboard/page.tsx     # User dashboard
│   │   │   ├── get-token/page.tsx     # Service selection + token generation
│   │   │   ├── my-token/page.tsx      # Live queue position
│   │   │   ├── history/page.tsx       # Token history table
│   │   │   └── admin/
│   │   │       ├── login/page.tsx
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── queue/page.tsx     # Queue control
│   │   │       ├── services/page.tsx  # Service CRUD
│   │   │       └── reports/page.tsx   # Daily reports
│   │   ├── components/
│   │   │   ├── ui/                    # Button, Card, Badge, Input (Radix-styled)
│   │   │   ├── Navbar.tsx             # Responsive nav with mobile drawer
│   │   │   ├── ProtectedRoute.tsx     # Auth guard
│   │   │   └── NoiseOverlay.tsx       # SVG grain overlay
│   │   ├── context/
│   │   │   ├── AuthContext.tsx         # Auth state (JWT + user)
│   │   │   └── LenisContext.tsx        # Smooth scroll provider
│   │   ├── lib/
│   │   │   ├── api.ts                 # Axios client + typed endpoints
│   │   │   └── utils.ts               # cn(), formatDate(), formatTime()
│   │   └── fonts/
│   │       └── cabinet-grotesk-variable.woff2
│   ├── public/fonts/
│   ├── next.config.ts
│   ├── postcss.config.mjs
│   ├── tailwind.config.ts (via @theme in globals.css)
│   └── package.json
│
├── backend/                           # Spring Boot REST API
│   └── src/main/java/com/smartqueue/
│       ├── config/DataInitializer.java
│       ├── controller/                # Auth, Service, Token, Admin, Notification
│       ├── dto/                       # Request/response DTOs
│       ├── exception/                 # Custom exceptions + global handler
│       ├── model/                     # User, Service, Token, Notification
│       ├── repository/                # Spring Data JPA repositories
│       ├── security/                  # JWT filter/provider, SecurityConfig
│       └── service/                   # AuthService, TokenService, etc.
│   └── pom.xml
│
└── database/
    └── schema.sql
```

---

## 4. Prerequisites

- **Java 17+** (JDK)
- **Maven 3.8+**
- **Node.js 18+** and **npm**
- **MySQL 8+** running locally

---

## 5. Database Setup (MySQL)

```bash
mysql -u root -p < database/schema.sql
```

This creates the `smart_queue_manager` database, all tables, foreign keys, seed services, and the default admin.

---

## 6. Backend Setup & Run

```bash
cd backend
# Optionally set DB_USERNAME, DB_PASSWORD, JWT_SECRET in .env
mvn spring-boot:run
```

The API is served at **http://localhost:8080/api**.

---

## 7. Frontend Setup & Run

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**.

The Next.js `rewrites` in `next.config.ts` proxy `/api/*` to `http://localhost:8080/api/*`, so the frontend and backend share the same origin in the browser — no CORS issues.

If your backend runs elsewhere, set:

```
NEXT_PUBLIC_API_BASE_URL=http://your-host:8080/api
```

---

## 8. Default Admin Account

| Field    | Value              |
| -------- | ------------------ |
| Email    | `admin@queue.com`  |
| Password | `admin123`         |

Login at **http://localhost:5173/admin/login**.

---

## 9. REST API Reference

Base URL: `http://localhost:8080/api` — all endpoints return/accept JSON.

### Authentication (public)

| Method | Endpoint            | Body                                            | Description                      |
| ------ | ------------------- | ----------------------------------------------- | -------------------------------- |
| POST   | `/api/auth/register`| `{ name, email, password, phone }`              | Register a user (role USER)      |
| POST   | `/api/auth/login`   | `{ email, password }`                           | Login, returns JWT + user info   |

### Services

| Method | Endpoint              | Auth  | Description                         |
| ------ | --------------------- | ----- | ----------------------------------- |
| GET    | `/api/services`       | Public | Active services. `?includeInactive=true` for admin |
| POST   | `/api/services`       | ADMIN | Create service                      |
| PUT    | `/api/services/{id}`  | ADMIN | Update service                      |
| DELETE | `/api/services/{id}`  | ADMIN | Delete service                      |

### Tokens

| Method | Endpoint                  | Auth  | Description                                   |
| ------ | ------------------------- | ----- | --------------------------------------------- |
| POST   | `/api/tokens`             | USER  | Create a token: `{ serviceId }`               |
| GET    | `/api/tokens/my`          | USER  | Current active token                          |
| GET    | `/api/tokens/history`     | USER  | Logged-in user's token history                |
| GET    | `/api/tokens/{id}`        | USER/ADMIN | Token detail (users can only view their own) |
| GET    | `/api/tokens/status?serviceId={id}` | Public | Live queue status for a service   |

### Admin queue control (ADMIN only)

| Method | Endpoint                         | Description                                  |
| ------ | -------------------------------- | -------------------------------------------- |
| GET    | `/api/admin/queue?serviceId={id}`| Current serving + waiting tokens             |
| POST   | `/api/admin/queue/next?serviceId={id}` | Call next waiting token (FIFO)        |
| PUT    | `/api/admin/tokens/{id}/complete` | Complete a SERVING token                     |
| PUT    | `/api/admin/tokens/{id}/cancel`  | Cancel a WAITING or SERVING token            |
| GET    | `/api/admin/reports/today`       | Today's statistics + token list              |

### Notifications (USER)

| Method | Endpoint                      | Description                    |
| ------ | ----------------------------- | ------------------------------ |
| GET    | `/api/notifications`          | User's notifications           |
| GET    | `/api/notifications/unread-count` | Unread notification count  |
| PUT    | `/api/notifications/{id}/read`| Mark a notification as read    |

**Auth header:** `Authorization: Bearer <jwt-token>` for all protected endpoints.

---

## 10. Queue Business Rules

1. A user can hold only **one** active token (WAITING or SERVING) at a time.
2. Token numbers are generated automatically per service per day (`A001`, `A002`, …).
3. Tokens are served strictly **FIFO** (by creation time).
4. Only **WAITING** tokens can be called.
5. Only one token is **SERVING** per service; calling next auto-completes the previous one.
6. Completed tokens never return to WAITING.
7. Cancelled tokens never become SERVING.
8. People-ahead / estimated wait are recomputed from the database on every request.
9. Estimated wait = people ahead × average service time (per-service, default 5 min).
10. All queue data is stored in MySQL.

---

## 11. Design Decisions

- **No shadcn/Aceternity/Magic UI** — all components are custom-styled Radix primitives.
- **No purple/indigo gradients** — warm editorial palette (terracotta, sage, charcoal, gold).
- **No glassmorphism** — hairline 1px borders with radius variation.
- **No centered hero + 3 cards** — asymmetric layout, full-bleed editorial sections, density contrast.
- **Typography**: two typefaces (Cabinet Grotesk for UI, Instrument Serif for display) with strong contrast. Display type uses `clamp(2.5rem, 10vw, 8rem)` with tight tracking.
- **Animations**: Motion for page transitions and micro-interactions, GSAP ScrollTrigger for 2 scroll-choreography moments (pinned hero parallax, staggered step reveal), Lenis smooth scroll — all respecting `prefers-reduced-motion`.
- **Accessibility**: skip-to-content link, ARIA labels on nav landmarks, `role="alert"` on error messages, `aria-live="polite"` on queue status, `scope="col"` on table headers, `aria-describedby` on form errors.
- **SVG noise overlay** at 3.5% opacity for visual texture.
