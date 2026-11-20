# ARCHORA — Spaces Designed to Inspire.

**Ultra-premium Architecture & Interior Design Studio Platform**
Project 09 of the 7one Studio premium portfolio.

ARCHORA is a full-stack, production-grade website and business management platform for an international architecture and interior design studio: an editorial, image-rich marketing site, a complete portfolio CMS, a client consultation & quotation pipeline, a secure client portal, and a full administrative backoffice — in English and বাংলা, light and dark.

---

## Table of Contents
1. [Feature Overview](#feature-overview)
2. [Tech Stack](#tech-stack)
3. [Quick Start (Local Setup)](#quick-start-local-setup)
4. [Demo Accounts & Secure Links](#demo-accounts--secure-links)
5. [Platform Map](#platform-map)
6. [Database](#database)
7. [Security Model](#security-model)
8. [Deployment Guide (Vercel + Postgres)](#deployment-guide-vercel--postgres)
9. [Database Backup & Recovery](#database-backup--recovery)
10. [Project Structure](#project-structure)
11. [বাংলা নির্দেশিকা](#বাংলা-নির্দেশিকা)

---

## Feature Overview

### Public website (23 views)
Home (cinematic hero, featured projects, discipline showcases, philosophy, before/after slider, team, testimonial carousel, journal, CTA) · About · Our Studio · Our Team · Architecture Services · Interior Design · Residential Design · Commercial Design · Landscape Design · 3D Visualization (dynamic service detail pages) · Portfolio (category filters + live search) · Project Details (meta, concept, gallery, 3D renders, before/after, specs, related projects) · Before & After · Design Process · Materials & Finishes · Client Testimonials · Journal + Article pages · Careers · Request a Consultation (3-step form with reference image uploads) · Contact · FAQ · Privacy Policy · Terms & Conditions · Secure Quotation view.

### Client consultation & quotation system
- No-registration consultation requests with project type, property, size, budget, preferred date, description and **reference image uploads**.
- Admin approval → scheduling (in-person / video / phone) → internal notes → status pipeline.
- Quotation builder with line items, tax, discount, timeline, validity, terms.
- **Secure invitation links** (`/#/quotation/{token}`) — clients view and accept/decline proposals without an account; views are tracked (SENT → VIEWED → ACCEPTED/DECLINED/EXPIRED).

### Client portal (`/#/client`)
Profile · consultation history · project dossiers with milestone timelines and progress · quotation history with inline accept/decline · approved documents (signed download URLs) · project gallery · notifications. Clients can only ever read their own records — enforced server-side.

### Admin backoffice (`/#/admin`)
Dashboard (12 KPIs, consultation trend chart, quotation pipeline breakdown, activity log) · Projects CRUD with multi-image galleries, renders, before/after pairs, specs and uploads · Consultations (approve/reject/schedule/assign/notes) · Quotations (create, item editor, send, secure-link copy, status tracking) · Clients (+ create client accounts, internal notes) · Client Project assignments (progress, milestones, documents) · Services · Team · Testimonials · Journal CMS · Media Library (URL + upload) · Website Settings (hero, contact, SEO, logo — no code changes needed).

### Experience details
- English + **complete বাংলা translation** (UI chrome + seeded content) with a one-click switcher.
- **Dark / light mode** with persistent preferences (zustand + localStorage).
- Hash-based deep routing (`/#/portfolio`, `/#/project/villa-azure-coast`, `/#/admin`) — every view is linkable.
- Fullscreen lightbox with zoom, keyboard navigation and thumbnail strip.
- Draggable before/after comparison sliders.
- Editorial motion: scroll reveals, Ken Burns hero, hover zooms, counters, marquees (framer-motion).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) + TypeScript 5 |
| UI | Tailwind CSS 4, shadcn/ui, Lucide icons, custom editorial design system |
| Motion | Framer Motion |
| State | Zustand (prefs/routing), TanStack Query (server state) |
| Database | Prisma ORM — SQLite (dev) / PostgreSQL (production-ready) |
| Auth | Custom sessions: scrypt password hashing, HMAC-SHA256 signed HttpOnly cookies |
| Security | Same-origin CSRF guard, in-memory rate limiting, signed temporary file URLs, server-side validation with sanitization |
| Images | Curated Unsplash photography (Unsplash License) + admin uploads to private storage |

---

## Quick Start (Local Setup)

```bash
# 1. Install dependencies
bun install          # or: npm install

# 2. Configure environment
cp .env.example .env # then edit DATABASE_URL + SESSION_SECRET

# 3. Create the database schema
bun run db:push

# 4. Seed the demo studio (12 projects, services, team, journal, clients, quotations…)
bun prisma/seed.ts

# 5. Run
bun run dev          # http://localhost:3000

# Lint
bun run lint
```

> The SQLite file lives in `db/custom.db`; admin uploads are stored in `db/uploads/` (private — served only through authenticated/signed API routes).

---

## Demo Accounts & Secure Links

| Role | Credentials |
|---|---|
| **Admin** | `admin@archora.studio` / `Archora@2024` |
| Admin (editor) | `editor@archora.studio` / `Editor@2024` |
| **Client portal** | `client@demo.com` / `demo1234` |
| Client 2 | `nusrat@meridianhotels.com` / `demo1234` |

Secure quotation invitation (no login needed):
`http://localhost:3000/#/quotation/qt-demo-azure-coast-2024`

---

## Platform Map

```
/#/                    Home
/#/about               About Us            /#/studio          Our Studio
/#/team                Our Team            /#/services        Services index
/#/service/{slug}      architecture | interior | residential | commercial | landscape | visualization
/#/portfolio           Portfolio           /#/project/{slug}  Project detail
/#/before-after        Before & After      /#/process         Design Process
/#/materials           Materials           /#/testimonials    Testimonials
/#/journal             Journal             /#/journal/{slug}  Article
/#/careers             Careers             /#/consultation    Request consultation
/#/contact             Contact             /#/faq             FAQ
/#/privacy             Privacy             /#/terms           Terms
/#/client              Client portal       /#/admin           Admin backoffice
/#/quotation/{token}   Secure public quotation view
```

API surface: `/api/auth/*`, `/api/projects`, `/api/services`, `/api/team`, `/api/testimonials`, `/api/blog`, `/api/settings`, `/api/consultations`, `/api/quotations/{token}`, `/api/upload`, `/api/media/file/{name}`, and protected `/api/admin/*` + `/api/client/*` routes.

---

## Database

22 models with proper relations, cascades and unique constraints:

`Role, AdminUser, Client, TeamMember, ProjectCategory, Project, ProjectImage, Service, ConsultationRequest, ConsultationAppointment, Quotation, QuotationItem, ClientProject, ProjectMilestone, ProjectDocument, Testimonial, BlogPost, MediaLibrary, Notification, WebsiteSettings, ActivityLog`

The schema ships as SQLite for zero-config local development. For production, change `datasource db { provider = "postgresql" }` in `prisma/schema.prisma` and run `bun run db:push` (or generate a migration with `bun run db:migrate`) — no application code changes are required.

---

## Security Model

- **Passwords** — scrypt (memory-hard KDF) with per-user salt, constant-time comparison.
- **Sessions** — HMAC-SHA256-signed payloads in HttpOnly, SameSite=Lax cookies with 7-day expiry.
- **CSRF** — state-changing requests verify same-origin (`Origin` header check) on every mutation route.
- **Rate limiting** — login (15/10min/IP), consultations (8/hour/IP), uploads (20/hour/IP).
- **Validation** — every route validates and truncates input server-side; emails/phones regex-checked; JSON fields parsed defensively.
- **SQL injection** — Prisma parameterized queries exclusively.
- **XSS** — React escaping; no `dangerouslySetInnerHTML` on user content.
- **File uploads** — session required, MIME allow-list (JPEG/PNG/WEBP/GIF), 5 MB cap, randomized names, `basename()` path-traversal guard, `X-Content-Type-Options: nosniff`.
- **Private documents** — stored outside `public/`; access requires a session **or** an HMAC-signed expiring URL (`?exp=&sig=`) generated per document.
- **Client isolation** — every `/api/client/*` query is scoped by the session's own id; the portal cannot read another client's data.
- **Audit trail** — `ActivityLog` records admin logins and every create/update/delete with user, entity and IP.
- **Secrets** — held in environment variables only; `.env` is git-ignored and `.env.example` documents the shape.

---

## Deployment Guide (Vercel + Postgres)

1. **Provision Postgres** — Vercel Postgres / Neon / Supabase. Copy the pooled connection string.
2. **Schema switch** — in `prisma/schema.prisma` set `provider = "postgresql"`; keep `DATABASE_URL` as the env var.
3. **Environment variables** (Vercel → Project → Settings → Environment Variables):
   - `DATABASE_URL` — the Postgres connection string
   - `SESSION_SECRET` — `openssl rand -hex 32`
4. **Migrate** — locally against the production DB: `bunx prisma migrate deploy` (or `bun run db:push` for first boot), then seed if desired.
5. **Uploads on serverless** — Vercel's filesystem is ephemeral. For production uploads either:
   - plug an S3-compatible/Cloudinary adapter into `src/app/api/upload/route.ts`, or
   - keep uploads in the database (BYTEA) or a mounted volume on a long-running host.
6. **Deploy** — `vercel --prod` (or connect the Git repo). Next.js 16 auto-detects; no custom build config needed.
7. **Post-deploy checklist** — sign in at `/#/admin`, change the seeded admin passwords, replace seeded admin passwords, verify consultation submission, and confirm the secure quotation link renders.

---

## Database Backup & Recovery

### SQLite (local/self-hosted)
```bash
# Backup (hot-safe with .backup)
sqlite3 db/custom.db ".backup 'backups/archora-$(date +%F).db'"

# Or file-level copy while the server is stopped
cp db/custom.db backups/archora-2024-06-01.db

# Restore
cp backups/archora-2024-06-01.db db/custom.db
bun run db:push   # reconcile schema if needed
```

### PostgreSQL (production)
```bash
# Scheduled backup (cron example — nightly 02:00)
pg_dump "$DATABASE_URL" -Fc -f backups/archora-$(date +%F).dump

# Restore
pg_restore --clean --if-exists -d "$DATABASE_URL" backups/archora-2024-06-01.dump
```
- Keep **daily** dumps for 30 days, **weekly** for 1 year; encrypt at rest and store off-site (S3 + versioning recommended).
- Managed providers (Neon/Supabase/Vercel Postgres) include point-in-time recovery — enable it.
- Test restores quarterly; a backup is only real once a restore has succeeded.
- `db/uploads/` must be backed up alongside the database (documents/images are referenced by URL).

---

## Project Structure

```
prisma/           schema.prisma (22 models) + seed.ts
db/               custom.db + private uploads/
src/app/api/      30 route handlers (public / admin / client)
src/app/          layout.tsx, page.tsx (hash router), globals.css
src/lib/          store, i18n (en/bn), auth, rate-limit, api-helpers, hooks, images, types
src/components/
  app/            providers, header, footer, primitives (Reveal, Lightbox, BeforeAfter…)
  views/          home, studio cluster, portfolio cluster, comms cluster
  admin/          admin-dashboard (all backoffice modules)
  client/         client-portal
  ui/             shadcn/ui library
```

---

## বাংলা নির্দেশিকা

### পরিচিতি
আর্কোরা — ৭ওয়ান স্টুডিওর প্রিমিয়াম পোর্টফোলিওর প্রজেক্ট ০৯। এটি একটি পূর্ণাঙ্গ ফুল-স্ট্যাক স্থাপত্য ও ইন্টেরিয়র ডিজাইন স্টুডিও প্ল্যাটফর্ম: সম্পাদকীয় ধাঁচের ওয়েবসাইট, পোর্টফোলিও CMS, ক্লায়েন্ট পরামর্শ ও কোটেশন ব্যবস্থা, সুরক্ষিত ক্লায়েন্ট পোর্টাল এবং সম্পূর্ণ অ্যাডমিন ড্যাশবোর্ড — ইংরেজি ও বাংলা উভয় ভাষায়, লাইট ও ডার্ক থিমে।

### লোকাল সেটআপ
```bash
bun install                  # ডিপেন্ডেন্সি ইনস্টল
cp .env.example .env         # DATABASE_URL ও SESSION_SECRET ঠিক করুন
bun run db:push              # ডাটাবেস স্কিমা তৈরি
bun prisma/seed.ts           # ডেমো ডেটা সিড (১২টি প্রকল্প, সেবা, টিম, জার্নাল…)
bun run dev                  # http://localhost:3000
```

### ডেমো অ্যাকাউন্ট
| ভূমিকা | ইমেইল | পাসওয়ার্ড |
|---|---|---|
| অ্যাডমিন | `admin@archora.studio` | `Archora@2024` |
| ক্লায়েন্ট পোর্টাল | `client@demo.com` | `demo1234` |

নিরাপদ কোটেশন লিংক (লগইন ছাড়াই): `/#/quotation/qt-demo-azure-coast-2024`

### মূল ফিচার
- **ভাষা** — হেডারের গ্লোব বোতামে এক ক্লিকে ইংরেজি ↔ বাংলা; পছন্দ সংরক্ষিত থাকে।
- **থিম** — চাঁদ/সূর্য বোতামে ডার্ক ↔ লাইট; পছন্দ সংরক্ষিত থাকে।
- **পোর্টফোলিও** — ক্যাটাগরি ফিল্টার ও লাইভ সার্চ; প্রতিটি প্রকল্পে গ্যালারি, থ্রিডি রেন্ডার, আগে-পরে স্লাইডার ও স্পেসিফিকেশন।
- **পরামর্শ** — ৩ ধাপের ফর্ম; রেফারেন্স ছবি আপলোডসহ; অ্যাডমিন অনুমোদন ও অ্যাপয়েন্টমেন্ট নির্ধারণ।
- **কোটেশন** — লাইন-আইটিম, কর, ছাড়সহ প্রস্তাব; নিরাপদ লিংকে ক্লায়েন্ট গ্রহণ/প্রত্যাখ্যান করতে পারেন।
- **ক্লায়েন্ট পোর্টাল** — প্রকল্প মাইলস্টোন, অগ্রগতি, ডকুমেন্ট, নোটিফিকেশন; ক্লায়েন্ট শুধু নিজের ডেটা দেখতে পারে।
- **অ্যাডমিন** — প্রকল্প/সেবা/টিম/জার্নাল/মিডিয়া/সেটিংস সবকিছু কোড ছাড়াই সম্পাদনাযোগ্য।

### ব্যাকআপ
```bash
sqlite3 db/custom.db ".backup 'backups/archora-তারিখ.db'"   # লোকাল ব্যাকআপ
pg_dump "$DATABASE_URL" -Fc -f backup.dump                  # প্রোডাকশন (Postgres)
```

### ডিপ্লয়মেন্ট
১. `prisma/schema.prisma`-তে provider `postgresql` করুন। ২. Vercel-এ `DATABASE_URL` ও `SESSION_SECRET` সেট করুন। ৩. `bunx prisma migrate deploy` চালান। ৪. `vercel --prod` দিয়ে ডিপ্লয় করুন। ৫. সিড করা অ্যাডমিন পাসওয়ার্ড অবশ্যই বদলান।

---

© 2024 ARCHORA Studio — a fictional brand crafted for the 7one Studio premium portfolio (Project 09).
Photography via Unsplash (Unsplash License). All names, projects and testimonials are fictional demo content.
