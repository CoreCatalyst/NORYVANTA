# NORYVANTA — Technical Audit, Stack Evaluation & Architecture Blueprint

**Brand:** NORYVANTA (`GLOBAL TECHNOLOGY SOLUTIONS`)  
**Legal Entity:** Noryvanta Global Private Limited  
**Website:** https://noryvantaglobal.com  
**Repository:** https://github.com/CoreCatalyst/NORYVANTA.git  
**Audit Baseline Commit:** `fe2906e`  

---

## PART 1 — Existing Project Technical Audit

Inspected directly from disk prior to extending the platform:

| Dimension | Baseline Finding |
|-----------|------------------|
| **Frontend Framework** | Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, Tailwind CSS `4.1.16` |
| **Backend Framework** | Next.js App Router Route Handlers (`src/app/api/**/route.ts`) & Server Components |
| **Language** | TypeScript `5.9.3` (`strict: true`) |
| **Database & ORM** | PostgreSQL (`postgresql-x64-18` service installed locally) with Prisma ORM `6.19.3` |
| **Codebase Size (Baseline)** | 87 TS/TSX files · 23 pages · 25 API route handlers · 10,574 lines · 20 Prisma models · 8 enums |
| **Key Libraries** | `@radix-ui/*`, `lucide-react`, `framer-motion`, `recharts`, `react-hook-form`, `zod`, `bcryptjs`, `react-markdown`, `remark-gfm`, `class-variance-authority`, `clsx`, `tailwind-merge` |
| **Authentication** | Custom DB-backed revocable `Session` tokens (HMAC-SHA256 hashed in Postgres) + `HttpOnly`, `SameSite=Lax`, `Secure` (prod) cookie + `bcryptjs` (cost 12) |
| **Security Controls** | Server-side Zod validation, Origin CSRF verification, in-memory sliding-window IP rate limiter, magic-byte upload validation, UUID filenames outside `public/` (`./storage/uploads`), safe Markdown (`skipHtml`), `AuditLog`, CSP & security headers in `next.config.ts` |
| **Deployment Config** | None committed yet (no `Dockerfile`, `vercel.json`, `railway.json`, or `.htaccess`) |
| **Build & Quality Status** | `eslint src --quiet`: clean · `tsc --noEmit`: clean · `next build`: clean across 30/30 baseline routes |
| **Known Baseline Gaps** | `.env` / PostgreSQL credentials pending local configuration; SMTP email dispatch pending provider setup; ClamAV malware scanner not yet attached; Chrome visual screenshot QA pending remote debugging enablement |

---

## PART 2 — Technology Stack Evaluation

| Criterion | Option A: PHP 8.x / Laravel / MySQL | Option B: Next.js / TypeScript / PostgreSQL / Prisma | Option C: Existing Project Stack |
|-----------|-------------------------------------|-----------------------------------------------------|----------------------------------|
| **Development Cost** | High rewrite cost (rebuilds all 23+ pages & 25+ APIs from scratch) | Matches current stack (zero rewrite) | Lowest — **0 migration cost** |
| **Hosting Compatibility** | Runs on basic shared cPanel & VPS | Requires Node.js runtime (VPS, Docker, Vercel, Railway, Render) | Same as Option B |
| **Performance** | Good (PHP-FPM + OPcache) | Excellent SSR/streaming + Turbopack + edge caching | Excellent (Next.js 16) |
| **Security** | Mature (Sanctum, CSRF, Eloquent) | Strong (Zod, Prisma parameterized queries, CSP, revocable DB sessions) | Already implemented & verified |
| **Scalability** | High (queues, Horizon, read replicas) | High (stateless containers, PgBouncer, Redis rate-limit/cache) | Ready to scale horizontally |
| **Database Management** | Eloquent migrations (MySQL/MariaDB) | Prisma schema + type-safe client (PostgreSQL `Decimal`, arrays, JSONB) | 28+ models & enums cleanly structured |
| **Maintenance** | Two languages (PHP + JS/TS frontend) | Single language (TypeScript end-to-end) | Lowest cognitive overhead |
| **Deployment Complexity** | Simple on shared cPanel | Simple on Vercel/Railway/VPS + Docker/PM2 | Straightforward with `DEPLOYMENT.md` |
| **API Development** | Strong REST API resources | Native App Router Route Handlers sharing Zod types with UI | Sharing schemas prevents drift |
| **Admin Dashboard** | Blade/Filament or separate React SPA | Native React + Recharts + Radix UI components | Already live (`/admin` & `/admin/tender-ops`) |
| **Long-Term Product Growth** | Good for classic CRUD | Superior for AI/RAG, SaaS, real-time BI dashboards, shared TS packages | Ideal for NORYVANTA AI/SaaS/Analytics roadmap |

### Final Technology Recommendation: **Option C (Existing Stack = Next.js 16 + TypeScript + PostgreSQL + Prisma)**
- **Why:** Option C *is* Option B and is already built, linted, type-checked, and security-hardened. Migrating to PHP/Laravel would discard 10,500+ lines of working TypeScript code solely to target legacy shared cPanel hosting, while sacrificing single-language end-to-end type safety, native AI SDK compatibility, and modern SaaS architecture.
- **No migration required:** All Part 4–9 Government Tender Participation modules, Document Vault, RBAC, and Private RFP modules integrate directly and cleanly into the existing stack.

---

## PART 3 — Frontend & Backend Architecture Decision

Separate `/frontend` and `/backend` microservices are **not** necessary at this stage and would add CORS, dual-deployment, duplicated types, and network latency overhead with zero benefit. A **modular monolith** in Next.js App Router cleanly separates concerns by folder while staying ready to extract workers/services later (e.g., email queue, ClamAV scanner, or AI document analyzer).

```mermaid
flowchart TD
    Public["Public Corporate Site (SSR / Dynamic Pages)"]
    ClientPortal["Client Portal (/client-portal)"]
    AdminConsole["Admin Console (/admin & /admin/tender-ops)"]
    API["REST API Layer (/src/app/api/**)"]
    Auth["RBAC & Revocable Session Auth (/src/lib/auth.ts, permissions.ts)"]
    Engine["Tender & Bid Engine (/src/lib/tender-engine.ts)"]
    Prisma["Prisma ORM (/prisma/schema.prisma)"]
    PG["PostgreSQL Database"]
    Vault["Isolated File Storage (./storage/uploads + optional AES-256-GCM)"]
    Ext["Official Gov Portals (GeM, CPPP, MahaTenders) — Manual / Authorized Links Only"]

    Public --> API
    ClientPortal --> Auth --> API
    AdminConsole --> Auth --> API
    API --> Engine
    API --> Prisma --> PG
    API --> Vault
    Public -.-> Ext
    AdminConsole -.-> Ext
```

---

## Final Folder Structure

```text
NORYVANTA/
  documentation/
    TECHNICAL_AUDIT_AND_ARCHITECTURE.md
  prisma/
    schema.prisma        # PostgreSQL schema (corporate + Tender Ops + Vault + RFP)
    seed.ts              # Idempotent seed (demo records explicitly flagged)
  public/
    assets/              # Official transparent WebP logos & icons
    images/              # Hero architectural visual
  src/
    app/
      page.tsx           # Homepage
      about/             # About NORYVANTA & Company Info
      services/          # 10 Core Services + Web & Mobile Hub
      solutions/         # Solutions + Future Divisions + AI/SaaS + Data Analytics (DEMO)
      tenders/           # Public Government Tender listings & detail pages
      procurement/       # Separate Private NORYVANTA RFP notices
      insights/          # Knowledge Centre / Blog
      careers/           # Openings & application form with resume upload
      company-profile/   # Company Profile + admin PDF download / print
      contact/           # Official Nagpur address, clickable tel/mailto, Maps dir, form
      quote/             # Full Project Inquiry form with attachments
      policies/          # 8 editable policy templates (Pending Legal Review)
      client-portal/     # Future-ready Client Portal
      admin/             # Admin Console + /admin/tender-ops
      api/               # REST API routes (auth, inquiries, tenders, tender-ops, procurement, files)
    components/          # Modular UI, layout, forms, dashboards, tender explorer
    lib/                 # company-config, auth, permissions, tender-engine, security, validations, data
  storage/uploads/       # Outside public/ (isolated documents & encrypted vault)
  .env.example
  API_DOCUMENTATION.md
  DATABASE_SETUP.md
  DEPLOYMENT.md
  INSTALLATION.md
  README.md
```

---

## PART 6 — Role-Based Access Control Matrix

| Permission | SUPER_ADMIN | DIRECTOR | ADMIN | TENDER_MGR | TENDER_EXEC | FINANCE_MGR | DOC_MGR | EDITOR | VIEWER | CLIENT |
|------------|:-----------:|:--------:|:-----:|:----------:|:-----------:|:-----------:|:-------:|:------:|:------:|:------:|
| `view_tender_ops` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| `manage_tenders` | ✓ | — | ✓ | ✓ | ✓ | — | — | — | — | — |
| `check_eligibility` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| `evaluate_bid` | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — |
| `approve_bid` (Mgmt Gate) | ✓ | ✓ | — | — | — | — | — | — | — | — |
| `view_financial_bid` | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | — | — | — |
| `manage_vault` | ✓ | — | ✓ | — | — | — | ✓ | — | — | — |
| `download_vault_doc` | ✓ | ✓ | ✓ | ✓ | — | ✓ | ✓ | — | — | — |
| `manage_rfp` | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — |
| `manage_site_settings` / `policies` | ✓ | — | ✓ | — | — | — | — | — | — | — |
| `view_audit_logs` | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |

---

## PART 10 — Security Checklist

- [x] `bcryptjs` (cost 12) password hashing.
- [x] Revocable DB-backed sessions (`HttpOnly`, `SameSite=Lax`, `Secure` in prod, HMAC-SHA256 hashed tokens).
- [x] Granular RBAC permissions verified inside Server Components and every API Route Handler.
- [x] Financial bid values & Vault downloads restricted by role (`view_financial_bid`, `download_vault_doc`, per-document `accessRoles`).
- [x] Origin-header CSRF check on all mutating routes.
- [x] Zod server-side input validation + honeypot fields on public forms.
- [x] Magic-byte + MIME/extension allowlist + UUID filenames outside `public/`.
- [x] Optional AES-256-GCM encryption at rest for Vault files (`VAULT_ENCRYPTION_KEY`).
- [x] Safe Markdown rendering (`skipHtml` + URL scheme allowlist).
- [x] Security headers (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- [x] Immutable `AuditLog` entries for logins, approvals, edits, and Vault downloads.
- [ ] **Production Pending:** Connect Redis/Upstash for multi-instance rate limiting, enable ClamAV daemon for active malware scanning, configure transactional SMTP/Resend, configure S3/R2 encrypted object storage, add TOTP MFA for `SUPER_ADMIN` / `DIRECTOR` / `FINANCE_MANAGER`, and schedule automated daily PostgreSQL encrypted backups (`pg_dump`).

---

## PART 11 — Hosting & Deployment Comparison

| Factor | Conventional PHP / Shared cPanel | VPS / Cloud Hosting (Recommended) |
|--------|----------------------------------|-----------------------------------|
| **Next.js 16 + Node 24 Support** | Limited / unavailable on standard shared plans | Full native support (Docker / PM2 / Vercel / Railway) |
| **PostgreSQL 16–18** | Rarely included | Managed Neon / Supabase / RDS / self-hosted |
| **Isolated Encrypted Vault Storage** | Basic filesystem | S3 / Cloudflare R2 private bucket or encrypted EBS volume |
| **Background Workers (ClamAV, Email, AI)** | Not supported | Supported cleanly via Docker Compose / worker service |
| **SSL & Backups** | Basic AutoSSL | Automated Let's Encrypt / Cloudflare TLS + automated snapshots |

**Recommended Production Topology:**
- **App (Web + API):** VPS (Ubuntu 24.04 + Docker/PM2 + Nginx/Caddy TLS) OR Railway / Render / Vercel.
- **Database:** Managed PostgreSQL (Neon, Supabase, or AWS RDS) with daily automated snapshots + PITR.
- **File Vault:** Private S3 / Cloudflare R2 bucket (zero public ACLs, presigned short-lived downloads).
- **Email:** Resend / AWS SES / authenticated SMTP for verification & deadline reminders.

---

## PART 12 — Phase Status & Roadmap

| Phase | Scope | Status |
|-------|-------|--------|
| 1 | Existing project audit & stack evaluation | **Complete** |
| 2 | Architecture, RBAC & documentation suite | **Complete** |
| 3 | Corporate website & approved brand identity | **Complete** (`fe2906e`) |
| 4 | Database schema, auth, RBAC & security layer | **Complete** (awaiting local `.env` DB credentials) |
| 5 | Tender discovery, filtering & 13-stage pipeline | **Complete** (`/tenders`, `/admin/tender-ops`) |
| 6 | Eligibility Checker & Bid/No-Bid decision engine | **Complete** (with Director approval gate) |
| 7 | Document Vault, Bid Prep checklists & Deadline Alerts | **Complete** (SMTP/ClamAV hooks ready) |
| 8 | Tender Analytics & separate Private RFP module | **Complete** (`/admin/tender-ops`, `/procurement`) |
| 9 | Security testing, MFA, ClamAV, SMTP & S3 migration | **Planned Next** (production hardening) |
| 10 | Live PostgreSQL verification, visual QA & launch | **Pending** (`.env` + MCA CIN verification + legal review) |
