<div align="center">
  <img src="./public/logo.png" alt="ClientDesk Logo" width="64" height="64" />
  <h1>ClientDesk</h1>
  <p>
    A multi-user Client Relationship Management (CRM) platform built with Next.js App Router, TypeScript, PostgreSQL, and Prisma — designed for Vercel serverless deployment and Phase 2 Express.js API integration.
  </p>
</div>

---

## Overview

ClientDesk helps small businesses and service teams manage client relationships, track leads, organize follow-up tasks, log interaction notes, and monitor workspace activity in one place.

Every user account is strictly isolated at the database query level (`ownerId`) and protected with HTTP-only cookie sessions, Resend email verification, Cloudflare Turnstile bot protection, and PostgreSQL-backed rate limiting.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19 |
| **Language** | TypeScript (`strict: true`) |
| **Styling & UI** | Tailwind CSS v4, Lucide React |
| **Forms & Validation** | React Hook Form, Zod |
| **Database & ORM** | PostgreSQL (Neon / Supabase), Prisma ORM |
| **Authentication** | `bcryptjs` (cost 12), HMAC-SHA256 opaque DB sessions |
| **Email Verification** | Resend HTTPS API |
| **Bot Protection** | Cloudflare Turnstile (`siteverify`) |
| **Deployment** | Vercel Serverless |

---

## Key Features

### Authentication & Multi-Tenant Security
- **Registration & Login (`/register`, `/login`, `/verify-email`):** Zod-validated signup and login protected by Cloudflare Turnstile (`action="signup"` / `"login"`).
- **Email Verification:** Single-use, 24-hour HMAC-SHA256-hashed verification tokens delivered via Resend; unverified accounts are blocked from signing in (`403 EMAIL_NOT_VERIFIED`).
- **Session Management:** 32-byte random tokens stored hashed in PostgreSQL (`Session` table) and delivered via `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies with automatic session rotation on login and immediate revocation on logout.
- **Abuse & CSRF Protection:** Same-origin `Origin`/`Referer` + `sec-fetch-site` checks on all state-changing requests, `64 KB` JSON payload / `Content-Type` enforcement, atomic `Serializable` PostgreSQL rate limiting (`5/hr` per IP on signup, per-IP + per-IP/email login limits, and doubling resend cooldowns `60s` → `120s` → `240s`...).
- **Strict Tenant Isolation:** All API handlers derive `ownerId` from the authenticated server session and scope all reads and mutations to that user.

### CRM Modules
- **Overview (`/overview`):** Live KPIs (total clients, active clients, new leads, pending & overdue tasks), unified client status distribution bar, upcoming follow-ups, and recent activity feed.
- **Clients (`/clients`, `/clients/[id]`):** Create, view, edit, and delete clients (with confirmation), duplicate email prevention, search by name/email/company, status filtering (`LEAD`, `ACTIVE`, `INACTIVE`), sortable columns, pagination, mobile card layout, interaction notes, and client-scoped tasks & activity history.
- **Tasks (`/tasks`):** Client-linked follow-up tasks with inline status (`TODO`, `IN_PROGRESS`, `COMPLETED`) and priority (`LOW`, `MEDIUM`, `HIGH`) controls, search, filters, due-date sorting, and overdue/upcoming indicators.
- **Activity (`/activity`):** Chronological audit trail generated automatically inside database transactions for client, task, and note actions.
- **Settings (`/settings`):** Editable user profile, workspace name, date format (`Asia/Kolkata` IST), default pagination size, and session sign-out.

---

## Project Structure

```text
prisma/
  schema.prisma                 # PostgreSQL schema (User, Session, EmailVerificationToken, RateLimitBucket, Client, Task, Note, Activity)
  migrations/                   # Versioned Prisma SQL migrations
src/
  middleware.ts                 # Edge cookie-presence guard for protected routes
  app/
    (auth)/                     # Public auth pages: /login, /register, /verify-email
    (app)/                      # Protected CRM pages: /overview, /clients, /clients/[id], /tasks, /activity, /settings
    api/                        # Authenticated REST Route Handlers
  components/
    ui/                         # Reusable UI primitives (Button, Badge, Card, Modal, ConfirmDialog, EmptyState, PageHeader)
    layout/                     # Responsive AppShell & UserProfileContext
    auth/                       # Cloudflare Turnstile widget
    dashboard/                  # OverviewView
    clients/                    # ClientsView, ClientFormModal, ClientDetailView
    tasks/                      # TasksView, TaskFormModal
    activity/                   # ActivityView
    settings/                   # SettingsView
  lib/
    auth/                       # password, session, csrf, request, rateLimit, email, turnstile
    database/                   # Prisma singleton & DTO serializers
    services/                   # ClientDeskDataProvider facade, httpApiAdapter, localAdapter, authService
    validations/                # Shared Zod schemas (auth.ts, crm.ts)
    utils/                      # Tailwind merge & IST date formatting helpers
  types/                        # Shared TypeScript interfaces
```

---

## Local Development

### Prerequisites
- Node.js `20+` (tested on `v22.17.0`)
- A hosted PostgreSQL database (Neon or Supabase)
- A Resend account & verified domain (or set `REQUIRE_EMAIL_VERIFICATION="false"` for local testing)
- A Cloudflare Turnstile widget (Site Key & Secret Key)

### 1. Clone and install dependencies

```bash
git clone https://github.com/sojwal-patil/ClientDesk.git
cd ClientDesk
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

### 3. Apply database migrations

```bash
npx prisma migrate deploy
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (unauthenticated visitors are redirected to `/login`).

---

## Deploying to Vercel

### 1. Required External Services
- **PostgreSQL:** Neon or Supabase (with both a pooled connection string for runtime and a direct connection string for migrations).
- **Resend:** API key + verified domain for transactional verification emails.
- **Cloudflare Turnstile:** Site Key + Secret Key configured for your production and preview hostnames.

### 2. Environment Variables

Configure these variables in **Vercel → Project Settings → Environment Variables** for both **Production** and **Preview**:

| Variable | Classification | Description |
| --- | --- | --- |
| `DATABASE_URL` | Secret | Pooled PostgreSQL connection string (e.g., Neon `-pooler`) |
| `DIRECT_URL` | Secret | Direct (non-pooled) PostgreSQL string for `prisma migrate deploy` |
| `AUTH_SECRET` | Secret | 64-char random hex string (`openssl rand -hex 32`) |
| `RESEND_API_KEY` | Secret | Resend API key |
| `TURNSTILE_SECRET` | Secret | Cloudflare Turnstile widget secret key |
| `NEXT_PUBLIC_DATA_PROVIDER` | Config | `"api"` |
| `NEXT_PUBLIC_API_BASE_URL` | Config | `"/api"` (or Phase 2 Express URL) |
| `REQUIRE_EMAIL_VERIFICATION` | Config | `"true"` |
| `EMAIL_FROM` | Config | Verified sender, e.g. `ClientDesk <no-reply@clientdesk.sojwal.dev>` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Config | Cloudflare Turnstile public site key |
| `TURNSTILE_HOSTNAMES` | Config | Comma-separated allowed hostnames (no `localhost` in Production) |

### 3. Build Command Override
Set the Vercel **Build Command** to:

```bash
npm run vercel-build
```

This runs `prisma generate && prisma migrate deploy && next build` on each deployment.

---

## Phase 2: Independent Express.js Backend

All frontend data access is isolated behind `ClientDeskDataProvider` (`src/lib/services/provider.ts`) and `clientdeskService` (`src/lib/services/clientdeskService.ts`).

To migrate the API layer to a standalone Node.js + Express.js backend without rewriting the UI:
1. Implement the endpoints documented in [API_CONTRACTS.md](./API_CONTRACTS.md) and `/api/auth/*` using `prisma/schema.prisma`.
2. Configure Express CORS with `credentials: true` for your Vercel frontend origin.
3. Point `NEXT_PUBLIC_API_BASE_URL` to your deployed Express API URL.

---

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma Client and build production bundle |
| `npm run vercel-build` | Generate Prisma Client, deploy migrations, and build |
| `npm run start` | Start local production server |
| `npm run typecheck` | Run TypeScript compiler (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run db:migrate` | Run Prisma development migrations |
| `npm run db:deploy` | Apply Prisma migrations in production/CI |
| `npm run db:studio` | Open Prisma Studio |
