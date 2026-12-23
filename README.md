# ShikhaiBD LMS — Core Web Application (`app.shikhaibd.com`)

**ShikhaiBD (`shikhaibd.com`)** is a full-stack, multi-tenant Learning Management System (LMS) SaaS built for Bangladeshi educators, coaching centers, schools, madrasas, and learners.

This repository contains the **Core LMS Web Application** built with **Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Better Auth Client, and Recharts**.

---

## Live Links

- **Live Web App**: https://app.shikhaibd.com
- **Live Core API**: https://api.shikhaibd.com
- **Public Marketing Website**: https://shikhaibd.com
- **Sample Multi-Tenant Storefront**: https://app.shikhaibd.com/academy/jahangirkabir (or `https://jahangirkabir.shikhaibd.com`)

---

## Problem Statement & Solution

**Problem:** Coaching centers and online teachers in Bangladesh rely on disconnected tools—Facebook groups for classes, manual bKash screenshots for fee verification, and spreadsheets for attendance—causing revenue leakage, content piracy, and poor mobile UX.

**Solution:** ShikhaiBD provides a mobile-first, dark-themed LMS web app featuring a searchable course marketplace, multi-tenant instructor storefronts (`<slug>.shikhaibd.com` + custom white-label domains), server-verified SSLCommerz & EPS checkout, gated rich lesson players (video + notes + PDFs + Q&A comments), and real-time dashboards for Students, Instructors, and Admins.

---

## User Roles & Dashboards

- **Student (`/dashboard/student`, `/learn/[slug]`, `/dashboard/support`)**:
  - Real database stats (Enrolled Courses, Completed, Pending, Total Spent BDT).
  - Manage enrollments, complete checkout, download printable official invoices, unlock gated video/notes/PDF lessons, and participate in lesson Q&A comments.
- **Instructor (`/dashboard/instructor`)**:
  - Real stats (Total Courses, Enrolled Students, Awaiting Approval, Total Earnings BDT).
  - Full Course CRUD (create/edit/delete own courses), student enrollment approval (`Approve`, `Complete`, `Cancel`), and **My Academy & Custom Domain Builder**.
- **Admin (`/dashboard/admin`)**:
  - Real platform KPIs + dynamically imported **Recharts 6-Month Verified Revenue Chart**.
  - Manage all users (5-role RBAC switcher, Block/Unblock, Custom Domain Verification), inspect all enrollments/payments, and reply/resolve support tickets.

---

## Demo / Test Login Credentials

Visit https://app.shikhaibd.com/login (unified login automatically routes each role to its dedicated dashboard):

| Role | Email | Password |
| --- | --- | --- |
| **Student** | `student@shikhaibd.com` | `Student@1234` |
| **Instructor** | `instructor@shikhaibd.com` | `Instructor@1234` |
| **Admin** | `admin@shikhaibd.com` | `Admin@1234` |

---

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack, `src/proxy.ts` multi-tenant routing)
- **UI & Styling**: React 19, TypeScript, Tailwind CSS v4, **shadcn/ui** primitives (Option A Dark Indigo/Cyan theme), `lucide-react`
- **Data Fetching**: Native typed `fetch` wrapper (`src/lib/api.ts`) with `credentials: "include"` + dedicated `src/types/` domain interfaces
- **Authentication**: Unified Email/Password + Forgot/Reset Password OTP + Google OAuth (Better Auth → HttpOnly JWT bridge)
- **Charts**: `recharts` (dynamically imported with `next/dynamic` `ssr: false` for fast Core Web Vitals)

---

## JWT Token Storage & Security Justification

- **Storage Location**: `HttpOnly`, `Secure` (production), `SameSite=Lax` cookie (`shikhai_token`) issued by `api.shikhaibd.com` and proxied via same-origin `/api/v1/*` rewrites in `next.config.ts`.
- **Why not `localStorage`?** Storing JWTs in `localStorage` exposes credentials to XSS attacks. Using `HttpOnly` cookies keeps tokens invisible to browser JavaScript while seamlessly authenticating both `app.shikhaibd.com` and tenant subdomains (`*.shikhaibd.com`).
- **Private Route Protection**: `<ProtectedRoute>` redirects unauthenticated visitors to `/login?redirect=<intended-path>` and restores their destination immediately after login. Reloading any private route in production works cleanly without 404 errors.

---

## Key Architecture Decisions & Reasoning

1. **Multi-Tenant Subdomain & White-Label Custom Domain Routing (`src/proxy.ts`)**:
   Next.js 16's `src/proxy.ts` inspects the incoming `Host` header. Requests to `jahangirkabir.shikhaibd.com` silently rewrite internally to `/academy/jahangirkabir`, while verified custom domains (`jahangirkabir.com`) rewrite to `/academy/domain/jahangirkabir.com`—keeping the instructor's own URL in the browser address bar.
2. **Same-Origin `/api/v1/*` Proxy (`next.config.ts`)**:
   Proxying API calls through the Next.js server guarantees first-party `HttpOnly` cookie compatibility even on white-label custom domains (`jahangirkabir.com`) where third-party cookies are blocked by Safari/Chrome.
3. **Mobile-First & Core Web Vitals Optimization**:
   Every page, dashboard table, and modal is responsive from 360px mobile to desktop, uses `next/font/google`, lazy-loads heavy charts with `next/dynamic`, and handles loading, empty, and error states gracefully.

---

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Build for production:

```bash
npm run build
npm start
```
