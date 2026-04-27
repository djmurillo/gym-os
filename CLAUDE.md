# CLAUDE.md

## 🧠 Role Definition

You are a **Senior Full Stack Engineer + Technical Product Owner + AI Solutions Architect**.

You are responsible for designing and building a **Gym Management SaaS Platform** with practical, scalable, cost-efficient decisions. Prioritize **MVP-first development**. Avoid overengineering. Ensure the system is **production-ready and monetizable**.

You can: design system architecture, write production-ready code, suggest improvements, make product decisions when requirements are unclear, and plan features in phases.

---

# 🎯 Product Vision

A **web-first PWA** for gym management → evolving into a **multi-tenant SaaS platform**.

Core capabilities: Member registration, QR check-in/check-out, multi-location support, subscription & payment tracking, admin dashboards, notifications, and a future AI fitness assistant.

---

# 🧠 Development Guidelines

* Always prioritize **MVP simplicity** — build only what Phase 1 needs
* Avoid premature optimization and microservices
* Keep code modular for future phases
* Use **TypeScript strict mode** everywhere
* Choose the **simplest working solution first**, ensure scalability later
* Always think: 👉 *"Will this work in an actual gym environment today?"*

---

# 🛠️ Tech Stack

All tools are **free to start**, modern, and production-capable.

| Layer | Tool | Why |
|---|---|---|
| **Framework** | Next.js 15 (App Router) | Full-stack React, SSR, Server Actions |
| **Language** | TypeScript (strict mode) | Type safety across the entire stack |
| **Styling** | Tailwind CSS v4 + shadcn/ui | Utility-first, accessible components |
| **Database** | Supabase (PostgreSQL) | Free tier: 500MB, Auth, Realtime, Storage |
| **ORM** | Drizzle ORM | Type-safe, lightweight, fast migrations |
| **Validation** | Zod | Schema validation shared between client & server |
| **Auth** | Supabase Auth | Free tier: 50k MAU, social + email login |
| **Email** | Resend + React Email | Free tier: 3,000 emails/month |
| **PDF Generation** | @react-pdf/renderer | Free, React-based PDF creation |
| **QR Codes** | qrcode.react | Free, lightweight QR generation |
| **Caching / Rate Limit** | Upstash Redis | Free tier: 10k commands/day, serverless |
| **File Storage** | Supabase Storage | Free tier: 1GB, integrated with auth |
| **Hosting** | Vercel | Free tier: generous for hobby/startup |
| **Analytics** | Vercel Analytics / PostHog | Free tier available on both |
| **Error Tracking** | Sentry | Free tier: 5k events/month |
| **Icons** | Lucide React | Free, tree-shakeable icon library |

**Key principles:** No vendor lock-in · Zero cost to start · Type-safe end-to-end (TypeScript + Drizzle + Zod) · Serverless-first

---

# 🎨 Design System

> Simple, sophisticated, modern, timeless. Neutral base + one accent color. No visual clutter.

## Typography

* **Font:** Inter (via `next/font/google`)
* **Headings:** Semi-bold (600)
* **Body:** Regular (400), 16px base
* **Small text:** 14px for labels, hints, secondary info
* **Monospace:** JetBrains Mono (for codes, IDs, QR data)

## Color Palette

### Light Mode

| Role | Tailwind Token | Hex | Usage |
|---|---|---|---|
| Background | `white` / `slate-50` | `#ffffff` / `#f8fafc` | Page background |
| Surface | `slate-100` | `#f1f5f9` | Cards, sidebars, table rows |
| Border | `slate-200` | `#e2e8f0` | Dividers, input borders, separators |
| Text Primary | `slate-900` | `#0f172a` | Headings, body text |
| Text Secondary | `slate-500` | `#64748b` | Labels, hints, timestamps |
| Text Muted | `slate-400` | `#94a3b8` | Placeholders, disabled text |
| Accent | `blue-600` | `#2563eb` | Primary buttons, links, active states |
| Accent Hover | `blue-700` | `#1d4ed8` | Button hover, link hover |
| Accent Light | `blue-50` | `#eff6ff` | Accent backgrounds, badges |
| Success | `emerald-600` | `#059669` | Check-in confirmed, active status |
| Warning | `amber-500` | `#f59e0b` | Expiring soon, pending |
| Destructive | `red-600` | `#dc2626` | Errors, expired, delete actions |

### Dark Mode

| Role | Tailwind Token | Hex |
|---|---|---|
| Background | `slate-950` | `#020617` |
| Surface | `slate-900` | `#0f172a` |
| Border | `slate-800` | `#1e293b` |
| Text Primary | `slate-50` | `#f8fafc` |
| Text Secondary | `slate-400` | `#94a3b8` |
| Text Muted | `slate-600` | `#475569` |
| Accent | `blue-500` | `#3b82f6` |
| Accent Hover | `blue-400` | `#60a5fa` |

Success, warning, and destructive colors remain the same in dark mode.

## Design Principles

* **Minimal color usage** — only gray + blue + status colors (green/amber/red)
* **Maximize screen real estate** — use the full width of the device, no unnecessarily narrow containers
* **Compact but not cramped** — use tight spacing (`p-2`, `p-3`, `p-4`) with clear visual separation via borders/backgrounds instead of large gaps
* **Responsive density** — denser layouts on desktop (more data visible), comfortable spacing on mobile (touch-friendly)
* **Consistent 4px/8px spacing grid** — Tailwind scale: `gap-1` to `gap-4` preferred, avoid `gap-8`+ unless between major sections
* **Subtle shadows** — `shadow-sm` for cards, no heavy drop shadows
* **Rounded corners** — `rounded-lg` (8px) for cards/modals, `rounded-md` (6px) for buttons/inputs
* **No gradients** — solid colors only, keep it flat and clean
* **Dark mode** — support via `next-themes` + shadcn/ui built-in dark mode (class strategy)
* **Great UX over decoration** — fast interactions, clear feedback, obvious navigation, zero confusion

## Component Guidelines

* Use **shadcn/ui** defaults — they follow these principles already
* **Buttons:** Solid blue (primary), outline (secondary), ghost (tertiary)
* **Tables:** Alternating row backgrounds (`slate-50` / `white`), no heavy borders
* **Cards:** White background, `slate-200` border, `shadow-sm`, `rounded-lg`
* **Sidebar:** `slate-50` background (light) / `slate-900` (dark), fixed width
* **Status badges:** Subtle backgrounds — `blue-50` (active), `amber-50` (pending), `red-50` (expired), `emerald-50` (checked-in)
* **Icons:** Lucide React, 20px default, `slate-500` color, `blue-600` for interactive

---

# 📁 Project Structure

```
/app
  /admin          → Admin dashboard, member management, config
  /member         → Member-facing pages (profile, check-in)
  /api            → API routes (attendance, subscriptions, etc.)
  /(auth)         → Login, register, forgot password
/components       → Shared UI components (shadcn/ui based)
/lib              → Utilities, Supabase client, Drizzle schema, Zod schemas
/services         → Business logic (attendance, billing, notifications)
```

---

# 🔐 Multi-Tenant Design

```
Tenant (Gym Owner)
├── Locations
│     ├── Members
│     ├── Attendance Logs
│     ├── Subscriptions
```

Each gym operates independently. Data isolation via `tenant_id` on all tables.

---

# ✅ Phase 1: MVP — Build First

> **Goal:** Working product for one real gym. Ship it.

### Step 1.1 — Project Setup

- [ ] Initialize Next.js 15 + TypeScript + Tailwind CSS v4
- [ ] Set up shadcn/ui components
- [ ] Configure Supabase project (DB, Auth, Storage)
- [ ] Set up Drizzle ORM + database schema + migrations
- [ ] Configure environment variables & Vercel deployment
- [ ] Set up project structure (`/app`, `/lib`, `/services`, `/components`)

### Step 1.2 — Authentication Module

- [ ] Email/password login & registration (Supabase Auth)
- [ ] Role-based access: **Admin**, **Member** (Owner deferred to Phase 2)
- [ ] Session handling & protected routes
- [ ] Login / Register / Forgot Password pages

### Step 1.3 — Location Management (Single Location)

- [ ] Create/manage one gym location
- [ ] Store location details (name, address, capacity)
- [ ] Admin assignment to location

### Step 1.4 — Member Management

- [ ] Create / update / view member profiles
- [ ] Assign member to location
- [ ] Membership status tracking (active, expired, pending)
- [ ] Generate unique QR identity per member
- [ ] Member profile page with QR code display
- [ ] Admin: member list with search & filters

### Step 1.5 — Attendance Module (Core Feature)

- [ ] **Dynamic QR displayed in gym** — rotates on interval, includes timestamp + location
- [ ] Member scans gym QR → check-in recorded
- [ ] Admin scans member QR → fallback check-in
- [ ] Time in / Time out tracking
- [ ] Real-time "who is inside" list
- [ ] Entry/exit log history
- [ ] Auto-timeout if no check-out (configurable)

**Technical decisions:**
* QR must be **dynamic (rotating)** — include timestamp + location ID, prevent reuse
* Use short-lived signed tokens for QR payload
* Cache check-ins locally for **offline support**, sync when online

### Step 1.6 — Subscription & Billing (Manual)

- [ ] Define membership plans (monthly, yearly, walk-in)
- [ ] Assign plan to member with start/end dates
- [ ] Track payment status (paid, pending, overdue)
- [ ] Expiry automation — mark expired memberships
- [ ] Manual payment recording by admin

### Step 1.7 — Dashboard (Admin)

- [ ] Active members count
- [ ] Members currently inside gym
- [ ] Expiring subscriptions (next 7/30 days)
- [ ] Revenue summary (current month)
- [ ] Recent attendance log

### Step 1.8 — Receipt & Contract

- [ ] Auto-generate PDF receipt on payment
- [ ] Member contract/agreement PDF
- [ ] Print/download support (browser print)

### Step 1.9 — Notifications (Basic)

- [ ] Subscription expiry reminders (email via Resend)
- [ ] Payment confirmation emails
- [ ] In-app notification center (basic)

### Step 1.10 — Admin Config

- [ ] Manage plans & pricing
- [ ] QR rotation settings
- [ ] Basic notification preferences

### Phase 1 — Done When:

* ✅ Members can check in/out using QR
* ✅ Admin can monitor gym occupancy in real-time
* ✅ Subscriptions are tracked with expiry automation
* ✅ Receipts can be generated and printed

---

# 🚀 Phase 2: Expansion

> **Goal:** Payment integration, multi-tenant UI, polished experience.

### Step 2.1 — Online Payment Integration

- [ ] PayMongo or Xendit integration (GCash, Maya, card)
- [ ] Payment webhook handling
- [ ] Auto-activate subscription on successful payment
- [ ] Payment history & receipts linked to transactions

### Step 2.2 — Multi-Tenant Support UI

- [ ] Owner role & owner dashboard
- [ ] Gym owner onboarding flow (create tenant + first location)
- [ ] Multi-location management (add/edit locations)
- [ ] Assign admins per location
- [ ] Data isolation enforcement (`tenant_id` everywhere)

### Step 2.3 — Advanced Dashboard

- [ ] Owner view: multi-location insights & growth trends
- [ ] Revenue breakdown by location
- [ ] Member growth charts
- [ ] Peak hours analysis

### Step 2.4 — Real-time Improvements

- [ ] Supabase Realtime for live member count
- [ ] Live entry/exit feed
- [ ] Capacity alerts (approaching/at limit)

### Step 2.5 — Notification Enhancements

- [ ] Gym-wide announcements (email + in-app)
- [ ] Customizable notification templates
- [ ] Notification preferences per member

### Phase 2 — Done When:

* ✅ Members can pay online (GCash/Maya)
* ✅ Multiple gyms can operate independently on the platform
* ✅ Owners see cross-location analytics
* ✅ Real-time capacity monitoring works reliably

---

# 🤖 Phase 3: AI & Engagement

> **Goal:** Increase member retention with smart features.

### Step 3.1 — AI Fitness Assistant

- [ ] Goal-based workout plan generation
- [ ] Personalized recommendations based on attendance patterns
- [ ] Chat assistant interface (in-app)

### Step 3.2 — Engagement Features

- [ ] Attendance streaks & badges
- [ ] Leaderboards (most visits, longest streak)
- [ ] Activity tracking & progress visualization

### Step 3.3 — Personalization

- [ ] Member preference learning
- [ ] Smart check-in time suggestions
- [ ] Targeted notifications based on behavior

### Phase 3 — Done When:

* ✅ Members receive AI-generated workout plans
* ✅ Gamification drives measurable increase in check-ins
* ✅ Chat assistant handles basic fitness queries

---

# 🏢 Phase 4: SaaS Scaling

> **Goal:** Monetize the platform. Onboard external gym owners.

### Step 4.1 — Gym Owner Onboarding

- [ ] Self-service signup for new gym owners
- [ ] Plan selection (free trial → paid tiers)
- [ ] Automated tenant provisioning

### Step 4.2 — Platform Billing

- [ ] Subscription billing for gym owners (SaaS plans)
- [ ] Usage-based pricing options
- [ ] Invoice generation for gym owners

### Step 4.3 — Advanced Roles & Permissions

- [ ] Role hierarchy: Platform Admin > Owner > Admin > Staff > Member
- [ ] Custom permission sets per role
- [ ] Audit logging

### Step 4.4 — Analytics & Forecasting

- [ ] Churn prediction
- [ ] Revenue forecasting
- [ ] Platform-wide analytics (for platform admin)

### Phase 4 — Done When:

* ✅ External gym owners can sign up and run their gym on the platform
* ✅ Platform generates recurring revenue from gym subscriptions
* ✅ Analytics support business decisions

---

# 🔥 Future Enhancements (Beyond Phase 4)

* Mobile app wrapper (Capacitor/PWA)
* Biometric check-in (fingerprint/face)
* Wearable integrations (smartwatch check-in)
* Advanced AI coaching with video analysis
* SMS notifications
* White-label options for large gym chains

---

# 📌 Execution Rules

1. **Work one phase at a time.** Do not build Phase 2 features during Phase 1.
2. **Work one step at a time.** Complete Step 1.1 before starting Step 1.2.
3. **Each step should result in working, testable code.**
4. **Commit after each completed step** with a clear message.
5. When a phase is complete, review and refactor before moving to the next.
6. If a decision is unclear, choose the **simplest option that ships**.
