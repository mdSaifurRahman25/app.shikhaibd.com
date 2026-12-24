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

**Solution:** ShikhaiBD provides a mobile-first, **Editorial Emerald & Warm Cream** LMS web app featuring isolated multi-tenant academy storefronts (`<slug>.shikhaibd.com` + custom white-label domains, `/courses`, `/blog`, `/docs`, `/about`, `/contact`), server-verified SSLCommerz & EPS checkout with downloadable **PDF Invoices**, gated rich lesson players (video + notes + PDFs + Q&A comments), **PDF Completion Certificates**, **Course-Scoped Announcements**, a built-in **AI Study Tutor & Course AI Brain**, and real-time dashboards for Students, Academy Owners/Teachers, Moderators, Support Staff, and Super Admins.

---

## User Roles & Dashboards

- **Student (`/portal`, `/learn/[slug]`)**:
  - Unified persistent sidebar portal with real database stats (Enrolled Courses, Average Progress %, Certificates Earned, Total Paid BDT), Continue Learning banner, Academy Notices, Payments & PDF Invoices, Official PDF Certificates, Academy Support (with multi-image upload), Personal/Academic Profile, and floating **AI Study Tutor** (Bangla/English text + photo upload).
- **Academy Owner / Instructor / Staff (`/dashboard`)**:
  - Real Asia/Dhaka date-range financial stats (EPS/SSLCommerz split, Pending Payouts), Full Course & 3-Step Lesson Builder CRUD, Enrollment Approval (`Approve`, `Complete`, `Cancel`), **Student 360° Analytics** (including academic profile), **Course-Scoped Announcements**, **Course AI Study Brain**, Team Management, Academy Branding/Custom Domain/SMTP/Gateway Settings, and 2-tier Support.
- **Super Admin (`/admin`)**:
  - Platform Team vs Multi-Tenant Ecosystem KPIs, Asia/Dhaka date-range Managed Gateway revenue & 1% profit analytics, dynamically imported **Recharts 6-Month Verified Revenue Chart**, **360° Individual Business Analytics**, Academy Payouts Ledger, Users & Roles Governance (5-role RBAC switcher, Block/Unblock, Create Platform Staff), Support Desk, and **ShikhaiBD Sales AI Brain & Captured Leads**.

---

## Demo / Test Login Credentials

Unified login automatically routes each role to its dedicated dashboard:

| Role | Login URL | Email | Password / Notes |
| --- | --- | --- | --- |
| **Super Admin** | https://app.shikhaibd.com/login | `admin@shikhaibd.com` | `Admin@1234` |
| **Instructor (Academy Owner)** | https://jahangirkabir.shikhaibd.com/login | `instructor@shikhaibd.com` | `Instructor@1234` (Jahangir Kabir Academy — 5 courses) |
| **Instructor #2 (Academy Owner)** | https://shikhai-bd-academy.shikhaibd.com/login | `academy1@shikhaibd.com` | `Academy@1234` (Shikhai BD Academy — 5 courses) |
| **Student** | https://jahangirkabir.shikhaibd.com/login | `developerzonebd123@gmail.com` | Or register a fresh student via Email OTP / Google Sign-In in 30 seconds |

---

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack, `src/proxy.ts` multi-tenant routing)
- **UI & Styling**: React 19, TypeScript, Tailwind CSS v4, **shadcn/ui** primitives (Editorial Emerald & Warm Cream theme with `Newsreader` + `Plus Jakarta Sans`), `lucide-react`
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
