# Smart Queue Manager

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Spring_Boot-3.2-6db33f?style=flat-square&logo=springboot" alt="Spring Boot 3.2" />
  <img src="https://img.shields.io/badge/Java-17%2B-ed8b00?style=flat-square&logo=openjdk" alt="Java 17+" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=flat-square&logo=tailwindcss" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=flat-square" alt="License: MIT" />
</p>

<p align="center"><em>A warm, editorial-styled digital queue system — book a 1-hour slot in advance or grab a walk-in token, monitor your position live, and never stand in a line again.</em></p>

<p align="center">
  <a href="#-quick-start">Quick Start</a> &middot;
  <a href="#-features">Features</a> &middot;
  <a href="#-tech-stack">Tech Stack</a> &middot;
  <a href="#-project-structure">Project Structure</a> &middot;
  <a href="#-api-reference">API</a> &middot;
  <a href="#-configuration">Configuration</a> &middot;
  <a href="#-troubleshooting">Troubleshooting</a>
</p>

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#-features)
3. [Tech Stack](#-tech-stack)
4. [Design System](#design-system)
5. [Project Structure](#-project-structure)
6. [Prerequisites](#-prerequisites)
7. [Quick Start](#-quick-start)
8. [Detailed Setup](#-detailed-setup)
9. [Configuration](#-configuration)
10. [Database](#-database)
11. [Running the Application](#-running-the-application)
12. [Default Accounts](#-default-accounts)
13. [API Reference](#-api-reference)
14. [Queue Business Rules](#-queue-business-rules)
15. [Dark Mode](#-dark-mode)
16. [Scripts Reference](#-scripts-reference)
17. [Troubleshooting](#-troubleshooting)
18. [Design Decisions](#-design-decisions)
19. [Contributing](#contributing)
20. [License](#license)

---

## Overview

Smart Queue Manager replaces the physical queue. Customers either **reserve a 1-hour slot** in advance or **take a walk-in token** on arrival. Both flows share the same service catalogue, the same queue engine, and the same notification system. Admins manage everything from a single dashboard.

Every number on screen comes from a database — no hard-coded counts, no fake polling data.

---

## ✨ Features

### Customer flow
| Feature | Details |
|---------|---------|
| Registration | Full name, email, phone, password · duplicate-email guard |
| Login / Logout | JWT session · `HttpOnly` not required (sessionStorage) · role-based route guards |
| Service catalogue | 4 seeded services, each with its own daily queue |
| Walk-in token | One active token per user · auto-generated per service per day (`A001`, `B014`, …) |
| Advance booking | 1-hour slots, 09:00–17:00, up to 30 days ahead · race-condition safe (DB PK guard) · cancel & reschedule (while `CONFIRMED` and not yet started) |
| Live queue status | Currently serving, next 5 tokens, people ahead, estimated wait |
| Notifications | Bell icon · unread count · in-app + browser notifications · mark read / mark all read |
| My Bookings | Upcoming / Past tabs · cancel · inline reschedule with calendar |
| Token history | Filterable table + CSV export |
| Dark / Light mode | Full-theme toggle · persists to `localStorage` · respects `prefers-color-scheme` · no flash on load |

### Admin flow
| Feature | Details |
|---------|---------|
| Separate admin login | `admin@queue.com` / `admin123` (BCrypt-hashed in DB) |
| Dashboard | 5 stat cards (total today, served, waiting, completed, cancelled) · bookings table with tabs (All / Today / Upcoming / Past / Cancelled) · real-time via SSE |
| Queue control | Call next (strict FIFO) · complete / cancel current token |
| Service management | Add / edit / deactivate services · per-service average time |
| Daily reports | Totals + today's token table · CSV export |
| Real-time notifications | SSE stream (`/api/admin/sse/bookings`) for new / updated / cancelled bookings · toast + Web Notifications API |

### Queue engine
- Strict FIFO; only one `SERVING` token per service.
- Calling next auto-completes the previous `SERVING` token.
- Estimated wait = `peopleAhead × avgServiceMinutes` (configurable, default 5 min).
- Duplicate-token prevention (one active token per user).
- Slot double-booking prevention via `slot_occupancy` composite PK.

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | **Next.js 15** (App Router, Turbopack) · **React 19** · **TypeScript 5.8** · **Tailwind CSS 4** (CSS-first `@theme`) |
| UI primitives | **Radix UI** (Dialog, Dropdown, Select, Tabs, Tooltip) · **class-variance-authority** + **tailwind-merge** |
| Animation | **Motion** (page transitions, micro-interactions) · **GSAP 3 + ScrollTrigger** (hero pin, staggered reveals) · **Lenis** (smooth scroll) |
| 3D | **Three.js** + **@react-three/fiber** (ticket scene on `/book` success) |
| HTTP | **Axios** (typed API client with 401 interceptor) |
| Backend | **Java 17+** · **Spring Boot 3.2** · Spring MVC (REST) · Spring Security · Spring Data JPA · **Maven** |
| Security | **JWT** (`jjwt 0.12`) + **BCrypt** password hashing |
| Database | **H2** (in-memory, MySQL-compat mode) for local dev · **MySQL 8+** supported via `database/schema.sql` |
| Fonts | **Cabinet Grotesk** (Fontshare, `next/font/local`) + **Instrument Serif** (`next/font/google`) |

### Requirements

| Tool | Minimum version | Notes |
|------|----------------|-------|
| **Java (JDK)** | 17 | 17 or 25 both work; `pom.xml` sets `<java.version>17</java.version>` |
| **Maven** | 3.8+ | Or use the wrapper if you add one |
| **Node.js** | 18+ | 20/22 recommended; uses `--turbopack` |
| **npm** | 9+ | |
| MySQL | 8+ | *Optional* — see [Database](#-database) |

---

## Design System

| Aspect | Choice |
|--------|--------|
| Palette | Terracotta `#C45D3E` · Sage `#7A8B6F` · Charcoal `#2D2A26` · Warm White `#F5F2ED` · Gold `#B8956A` (+ dark equivalents `#1a1816` / `#222019` / `#2a2622` / `#e8e4de` / `#b0a99f`) |
| UI font | Cabinet Grotesk, `next/font/local` (`--font-ui`) |
| Display font | Instrument Serif, `next/font/google` (`--font-display`) |
| Borders | Hairline `1px` (`border-hairline`), radii `4px` / `6px` / `16px` / `24px` |
| Shadows | Soft `0 4px 16px rgba(196,93,62,0.08)` on hover — no glassmorphism |
| Grain | SVG `feTurbulence` noise overlay at 3.5 % opacity (`NoiseOverlay.tsx`) |
| Scroll | Lenis smooth scroll, ScrollTrigger choreography, `prefers-reduced-motion` respected |
| Dark mode | Class strategy via `@custom-variant dark (&:where(.dark, .dark *))` (Tailwind v4) — no `media` fallback |

---

## 📁 Project Structure

```
smart-queue-manager/
│
├── frontend/                         # Next.js 15 — App Router
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx              # Home (GSAP hero, editorial layout, CTA)
│   │   │   ├── layout.tsx            # Root layout (fonts, ThemeProvider, noise, no-flash script)
│   │   │   ├── globals.css           # @theme tokens, @custom-variant dark, keyframes
│   │   │   ├── icon.svg              # Favicon
│   │   │   ├── not-found.tsx         # Custom 404
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── dashboard/page.tsx    # User dashboard (stats, token, queue status, bookings)
│   │   │   ├── get-token/page.tsx    # Service picker → token creation
│   │   │   ├── my-token/page.tsx     # Live position & queue status
│   │   │   ├── history/page.tsx      # Token history (filters + CSV)
│   │   │   ├── book/page.tsx         # 4-step booking flow (service → date/slot → review → success)
│   │   │   ├── my-bookings/page.tsx  # Upcoming / Past tabs, cancel, reschedule modal
│   │   │   └── admin/
│   │   │       ├── login/page.tsx
│   │   │       ├── dashboard/page.tsx  # Stats + bookings table (tabs) + today's tokens + SSE toasts
│   │   │       ├── queue/page.tsx      # Call-next / complete / cancel
│   │   │       ├── services/page.tsx   # CRUD on services
│   │   │       └── reports/page.tsx    # Daily report (CSV export)
│   │   ├── components/
│   │   │   ├── ui/                   # Button, Card, Badge, Input, ErrorState (Radix + CVA)
│   │   │   ├── booking/
│   │   │   │   ├── CalendarMonth.tsx # Accessible month grid, keyboard nav
│   │   │   │   ├── SlotGrid.tsx      # Slot pills (available / booked / selected legend)
│   │   │   │   └── TicketScene.tsx   # R3F 3D ticket (frameloop demand, dark-aware)
│   │   │   ├── AnimatedBackground.tsx # Canvas particle network (brand hues, mouse influence)
│   │   │   ├── Navbar.tsx            # Sticky nav + theme toggle + notification bells
│   │   │   ├── ThemeToggle.tsx       # Sun/moon animated toggle
│   │   │   ├── NotificationsBell.tsx        # User bell
│   │   │   ├── AdminNotificationBell.tsx    # Admin bell (SSE-aware)
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── NoiseOverlay.tsx
│   │   ├── context/
│   │   │   ├── AuthContext.tsx       # JWT + user in sessionStorage
│   │   │   ├── ThemeContext.tsx      # light/dark + localStorage + prefers-color-scheme
│   │   │   └── LenisContext.tsx
│   │   ├── hooks/
│   │   │   └── useAdminSSE.ts        # EventSource hook with exponential reconnect
│   │   ├── lib/
│   │   │   ├── api.ts                # Axios instance + typed endpoints + 401 handler
│   │   │   └── utils.ts
│   │   └── fonts/
│   │       └── cabinet-grotesk-variable.woff2
│   ├── next.config.ts                # devIndicators:false, rewrites /api → :8080, Turbopack
│   ├── postcss.config.mjs
│   └── package.json
│
├── backend/                          # Spring Boot 3.2 REST API
│   └── src/main/java/com/smartqueue/
│       ├── SmartQueueManagerApplication.java
│       ├── config/DataInitializer.java          # Seeds services + default admin
│       ├── controller/               # Auth, Service, Token, Admin, Booking, Notification, Sse
│       ├── dto/                      # BookingRequest/Response, DayAvailability, etc.
│       ├── exception/                # Global handler + custom exceptions
│       ├── model/                    # User, Service, Token, Booking, SlotOccupancy, Notification
│       ├── repository/               # Spring Data JPA (incl. SlotOccupancyCustomRepository)
│       ├── security/                 # JwtFilter/Provider, SecurityConfig, UserDetailsService
│       ├── service/                  # Auth, Token, Booking, AdminBooking, Notification, AdminSse
│       └── util/SecurityUtil.java
│       └── resources/application.properties
│   └── pom.xml
│
└── database/
    └── schema.sql                    # Full MySQL DDL + seed services + default admin
```

---

## ⚡ Quick Start

```bash
# 1 — Clone
git clone https://github.com/<you>/smart-queue-manager.git
cd smart-queue-manager

# 2 — Backend (in a separate terminal, keep running)
cd backend
mvn spring-boot:run
# → API at http://localhost:8080/api  (H2 in-memory by default)

# 3 — Frontend (in a second terminal)
cd ../frontend
npm install
npm run dev
# → App at http://localhost:5173
```

Open **http://localhost:5173**, register a user, or sign in as admin (see [Default Accounts](#-default-accounts)).

> The included `application.properties` uses an **H2 in-memory** database so the project runs without MySQL. To use MySQL, see [Database](#-database).

---

## 🔧 Detailed Setup

### Step 1 — Clone & verify tooling

```bash
git clone https://github.com/<you>/smart-queue-manager.git
cd smart-queue-manager

java -version      # ≥ 17
mvn -version       # ≥ 3.8
node -v            # ≥ 18
npm -v             # ≥ 9
```

On Windows: ensure `java` and `mvn` are on `PATH`, or set `JAVA_HOME` to your JDK.

### Step 2 — Database (optional for local dev)

The default `application.properties` runs on **H2** (`jdbc:h2:mem:smartqueue;MODE=MySQL`) with `ddl-auto=create-drop`, so you can skip this step entirely for development.

To use **MySQL** (recommended for production-like runs / grading):

```bash
# Create the database and load schema + seeds
mysql -u root -p < database/schema.sql

# Or manually:
mysql -u root -p -e "CREATE DATABASE smart_queue_manager;"
mysql -u root -p smart_queue_manager < database/schema.sql
```

Then override the datasource — either edit `backend/src/main/resources/application.properties` or pass flags at launch (see [Configuration](#-configuration)):

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/smart_queue_manager?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=your_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

### Step 3 — Backend

```bash
cd backend

# Run in dev (H2 — no extra config needed)
mvn spring-boot:run

# Or, run with MySQL overrides
mvn spring-boot:run \
  -Dspring-boot.run.arguments="--spring.datasource.url=jdbc:mysql://localhost:3306/smart_queue_manager --spring.datasource.username=root --spring.datasource.password=your_password --spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver --spring.jpa.hibernate.ddl-auto=update --spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect"

# Build a fat jar
mvn package -DskipTests
java -jar target/smart-queue-manager-1.0.0.jar

# Run tests
mvn test
```

Backend serves on **http://localhost:8080** (`/api/*`).

### Step 4 — Frontend

```bash
cd frontend
npm install          # first time only
npm run dev          # → http://localhost:5173 (Turbopack, port 5173)
npm run build        # production build check (pre-render + Turbopack)
npm run lint         # ESLint (next lint)
```

`next.config.ts` rewrites `/api/*` → `http://localhost:8080/api/*` so the browser sees a single origin.

To point the frontend at a different backend:

```bash
# frontend/.env.local
NEXT_PUBLIC_API_BASE_URL=http://your-host:8080/api
```

Restart `npm run dev` after changing env files.

### Step 5 — Open the app

| URL | Purpose |
|-----|---------|
| http://localhost:5173 | Home |
| http://localhost:5173/register | Create a user account |
| http://localhost:5173/login | User login |
| http://localhost:5173/admin/login | Admin login |

---

## ⚙️ Configuration

### Backend (`application.properties` / env)

| Property | Env var | Default | Description |
|----------|---------|---------|-------------|
| `spring.datasource.url` | `SPRING_DATASOURCE_URL` | `jdbc:h2:mem:smartqueue;MODE=MySQL;…` | JDBC URL. Swap to MySQL for prod-like runs. |
| `spring.datasource.username` | `DB_USERNAME` | `sa` (H2) / `root` (MySQL) | DB user |
| `spring.datasource.password` | `DB_PASSWORD` | *(empty)* | DB password |
| `app.jwt.secret` | `JWT_SECRET` | dev secret (≥ 64 chars) | HMAC key for `jjwt`. **Change in production.** |
| `app.jwt.expiration-ms` | — | `86400000` (24 h) | Token lifetime |
| `app.queue.avg-service-minutes` | — | `5` | Default average minutes per token (used for wait estimate) |
| `app.queue.near-turn-threshold` | — | `3` | How many waiting users get "coming soon" notification |
| `app.booking.open-hour` | — | `9` | Booking window start (hour, 24h) |
| `app.booking.close-hour` | — | `17` | Booking window end (exclusive) |
| `app.booking.max-days-ahead` | — | `30` | How far ahead bookings are allowed |
| `server.port` | — | `8080` | API port |

Example — launch with overrides without editing the file:

```bash
JWT_SECRET="$(openssl rand -base64 48)" \
DB_USERNAME=root DB_PASSWORD=secret \
mvn spring-boot:run
```

### Frontend (`.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8080/api` | Backend base URL. Honors the Next.js rewrite in dev. |

---

## 🗄️ Database

### H2 (default, zero-setup)

`application.properties` ships with:

```properties
spring.datasource.url=jdbc:h2:mem:smartqueue;MODE=MySQL;DB_CLOSE_DELAY=-1;DATABASE_TO_LOWER=TRUE
spring.jpa.hibernate.ddl-auto=create-drop
```

- Created fresh on every backend start; dropped on shutdown.
- `DataInitializer.java` seeds the 4 services and the default admin.
- `H2Dialect` + `MODE=MySQL` keeps SQL portable with the MySQL DDL in `database/schema.sql`.

### MySQL

`database/schema.sql` is the **authoritative DDL** for MySQL. It creates:

- `users` — accounts (`USER` / `ADMIN`)
- `services` — catalogue (`token_prefix`, `avg_service_minutes`, `active`)
- `tokens` — walk-in queue tokens (`WAITING` / `SERVING` / `COMPLETED` / `CANCELLED`)
- `bookings` — 1-hour advance bookings (`CONFIRMED` / `CANCELLED`)
- `slot_occupancy` — composite PK `(service_id, booking_date, start_time)` — the DB-level double-booking guard
- `notifications` — user notifications (optional `token_id`)
- Seed: 4 services (A–D) + default admin `admin@queue.com`

Import once, then point the backend at MySQL as shown in [Detailed Setup](#step-2--database-optional-for-local-dev).

### Seeded data

| Service | Prefix | Description |
|---------|--------|-------------|
| General Enquiry | `A` | General information and enquiries |
| Cash Counter | `B` | Cash deposits and withdrawals |
| Customer Service | `C` | Customer support and assistance |
| Document Service | `D` | Document submission and verification |

---

## ▶️ Running the Application

Keep two terminals open:

```bash
# Terminal 1 — backend
cd backend && mvn spring-boot:run
# → http://localhost:8080/api  (health: GET /api/services → 200)

# Terminal 2 — frontend
cd frontend && npm run dev
# → http://localhost:5173
```

Production preview:

```bash
cd frontend && npm run build && npm start   # → http://localhost:3000 by default
cd backend  && mvn package -DskipTests && java -jar target/smart-queue-manager-1.0.0.jar
```

---

## 👤 Default Accounts

| Role | Email | Password | Where to sign in |
|------|-------|----------|------------------|
| Admin | `admin@queue.com` | `admin123` | `/admin/login` |
| User | *(register your own at `/register`)* | — | `/login` |

The admin password is stored as a **BCrypt** hash in `schema.sql` / seeded by `DataInitializer.java` and is never hard-coded in the frontend.

---

## 📡 API Reference

Base URL: `http://localhost:8080/api` · JSON in/out · Auth via `Authorization: Bearer <jwt>`.

### Authentication — public

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | `{ name, email, password, phone }` | Register — role `USER` |
| `POST` | `/api/auth/login` | `{ email, password }` | Login — returns `{ token, name, email, role }` |

### Services

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/services` | Public | Active services. `?includeInactive=true` for admin |
| `POST` | `/api/services` | `ADMIN` | Create service |
| `PUT` | `/api/services/{id}` | `ADMIN` | Update service |
| `DELETE` | `/api/services/{id}` | `ADMIN` | Deactivate service |

### Walk-in tokens

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/tokens` | `USER` | Create token `{ serviceId }` |
| `GET` | `/api/tokens/my` | `USER` | Current active token (or `null`) |
| `GET` | `/api/tokens/history` | `USER` | Own token history |
| `GET` | `/api/tokens/{id}` | `USER`/`ADMIN` | Token detail (users: own only) |
| `GET` | `/api/tokens/status?serviceId={id}` | Public | Live queue status |
| `PUT` | `/api/tokens/{id}/cancel` | `USER` | Cancel own `WAITING` token |

### Advance bookings

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/bookings/availability?serviceId={id}&date=YYYY-MM-DD` | `USER` | Day availability (slots, `booked`/`available`, `minDate`/`maxDate`) |
| `POST` | `/api/bookings` | `USER` | Create `{ serviceId, date, startTime }` |
| `GET` | `/api/bookings/upcoming` | `USER` | Own `CONFIRMED` bookings with date ≥ today |
| `GET` | `/api/bookings/past` | `USER` | Own past + cancelled |
| `PUT` | `/api/bookings/{id}/cancel` | `USER` | Cancel own `CONFIRMED` (future only) |
| `PUT` | `/api/bookings/{id}/reschedule` | `USER` | Reschedule `{ date, startTime }` |

### Admin — bookings

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/admin/bookings?status=CONFIRMED&filter=today\|upcoming\|past` | `ADMIN` | All bookings (filterable) |
| `GET` | `/api/admin/sse/bookings` | `ADMIN` | SSE stream — `booking-created` / `booking-updated` / `booking-cancelled` |

### Admin — queue & reports

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/admin/queue?serviceId={id}` | `ADMIN` | Serving + waiting |
| `POST` | `/api/admin/queue/next?serviceId={id}` | `ADMIN` | Call next (FIFO) |
| `PUT` | `/api/admin/tokens/{id}/complete` | `ADMIN` | Complete a `SERVING` token |
| `PUT` | `/api/admin/tokens/{id}/cancel` | `ADMIN` | Cancel a `WAITING`/`SERVING` token |
| `GET` | `/api/admin/reports/today` | `ADMIN` | Today's stats + token list |

### Notifications

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/notifications` | `USER` | Own notifications |
| `GET` | `/api/notifications/unread-count` | `USER` | Unread count |
| `PUT` | `/api/notifications/{id}/read` | `USER` | Mark one as read |
| `PUT` | `/api/notifications/read-all` | `USER` | Mark all as read |
| `GET` | `/api/admin/notifications` | `ADMIN` | Admin notifications |
| `GET` | `/api/admin/notifications/unread-count` | `ADMIN` | Admin unread count |
| `PUT` | `/api/admin/notifications/{id}/read` | `ADMIN` | Mark admin notification read |
| `PUT` | `/api/admin/notifications/read-all` | `ADMIN` | Mark all admin notifications read |

---

## 📋 Queue Business Rules

1. One **active** token (`WAITING` or `SERVING`) per user at a time.
2. Token numbers are per-service per-day: `A001`, `A002`, …
3. Strict **FIFO** by `created_at`.
4. Only `WAITING` tokens can be called.
5. Only one `SERVING` token per service; calling next auto-completes the previous `SERVING` one.
6. `COMPLETED` / `CANCELLED` are terminal — they never re-enter the queue.
7. `peopleAhead` / `estimatedWaitMinutes` recomputed from DB on every request (`peopleAhead × avgServiceMinutes`).
8. Booking slot double-booking is prevented by the `slot_occupancy` composite PK — concurrent `INSERT`s collide at the DB.
9. Booking `09:00–17:00`, hourly slots, window `today … today+30`.

---

## 🌓 Dark Mode

- Class strategy via `@custom-variant dark (&:where(.dark, .dark *))` (Tailwind CSS v4).
- Toggle in the **Navbar** (desktop + mobile).
- Persists to `localStorage` under `theme`; respects `prefers-color-scheme` on first visit.
- No-flash inline `<script>` in `<head>` sets `.dark` before first paint.
- Dark palette: `#1a1816` page / `#222019` cards / `#2a2622` hover / `#e8e4de` primary text / `#b0a99f` muted.

---

## 📜 Scripts Reference

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server with Turbopack on `:5173` |
| `npm run build` | Production build (Turbopack) |
| `npm start` | Serve production build |
| `npm run lint` | ESLint (`next lint`) |
| `npx tsc --noEmit` | Type-check without emitting |

### Backend

| Command | Description |
|---------|-------------|
| `mvn spring-boot:run` | Run API on `:8080` |
| `mvn test` | Run integration tests (`BookingFlow` + `QueueFlow`, H2) |
| `mvn package -DskipTests` | Build fat jar `target/smart-queue-manager-1.0.0.jar` |
| `java -jar target/smart-queue-manager-1.0.0.jar` | Run fat jar |
| `mvn package -DskipTests -q` | Quiet package (CI-friendly) |

---

## 🔧 Troubleshooting

| Symptom | Cause / Fix |
|---------|-------------|
| `Internal Server Error` on every page | `.next` cache is corrupt (common after abrupt `node` kill). `rm -rf frontend/.next` and restart `npm run dev`. |
| `Communications link failure` (MySQL) | MySQL not running or wrong credentials. Use H2 (default) or fix `DB_USERNAME` / `DB_PASSWORD`. |
| `Cannot load driver class: org.h2.Driver` | H2 was `test` scope — ensure `pom.xml` has `<scope>runtime</scope>` for `com.h2database:h2`. |
| Booking flow shows blank / no slots | The `select-slot` screen auto-loads availability for today. If you changed the date logic, ensure `loadAvailability(serviceId, date)` is called. |
| `Cannot resolve @custom-variant` | Tailwind ≥ 4.1 required. Reinstall: `npm i -D tailwindcss@latest @tailwindcss/postcss@latest`. |
| Dark mode only changes borders | Missing `@custom-variant dark (&:where(.dark, .dark *))` in `globals.css`. Tailwind v4 defaults `dark:` to `prefers-color-scheme`; the custom variant switches it to the `.dark` class on `<html>`. |
| CORS errors in browser | Frontend `next.config.ts` rewrites `/api/*` → `:8080`. Ensure backend is running when you hit an API route. |
| Port already in use (`EADDRINUSE`) | Another `node`/`java` is bound to `:5173`/`:8080`. `taskkill /F /IM node.exe` (Windows) or `lsof -i :5173` then `kill` (macOS/Linux). |
| Booking `"Slot just booked"` (409) | Expected when two users race the same slot — the `slot_occupancy` PK guarantees one winner. Pick another slot. |
| Notifications not updating live | Admin SSE requires an admin JWT. Ensure you're signed in as `admin@queue.com` on `/admin/dashboard`. Check the Network → EventSource tab. |

---

## 🎨 Design Decisions

- **No shadcn / Aceternity / Magic UI** — custom Radix primitives styled with `cva` + `tailwind-merge`.
- **No purple/indigo gradients** — warm editorial palette (terracotta · sage · charcoal · gold).
- **No glassmorphism** — hairline `1px` borders, radius contrast (4–6 px controls, 16–24 px panels).
- **No centered hero + 3 cards** — asymmetric hero, density contrast (4-column service grid on 1px gap), full-bleed `bg-charcoal` CTA.
- **Type**: Cabinet Grotesk (UI) + Instrument Serif (display, `clamp(2.5rem, 10vw, 8rem)`, tight tracking).
- **Animation**: Motion (page transitions, micro-interactions), GSAP ScrollTrigger (pinned hero parallax + staggered step reveal), Lenis smooth scroll — all gated behind `prefers-reduced-motion`.
- **A11y**: skip-to-content link, landmark `aria-label`, `role="alert"` on errors, `aria-live="polite"` on queue status, `scope="col"` on `<th>`, `aria-describedby` on inputs, `aria-selected`/`aria-disabled` on `CalendarMonth`/`SlotGrid`.
- **Noise**: SVG `feTurbulence` grain at 3.5 % `opacity` (4 % in dark) via `NoiseOverlay.tsx`.

---

## Contributing

1. Fork the repo · create a feature branch: `git checkout -b feat/my-feature`.
2. Make changes · run tests: `mvn test` · `npm run build`.
3. Commit: `git commit -m "feat: my feature"`.
4. Push & open a PR.

Please keep the warm editorial look and the queue invariants intact.

---

## License

MIT — do whatever you want, just keep the copyright notice.

---

<p align="center"><sub>Built with care — no fake data, every number comes from a database.</sub></p>
