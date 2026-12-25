# NORYVANTA — Corporate Website & Web Platform

Official corporate website and web platform for **NORYVANTA** (*Global Technology Solutions*), operated by **Noryvanta Global Private Limited**.

Enterprise-grade corporate IT website, Government Tender portal, Knowledge Centre, Careers portal, Company Profile, Client Portal foundation, and full Admin Management Dashboard built with **Next.js App Router**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM**, **PostgreSQL**, **Recharts**, and **Framer Motion**.

---

## Brand Assets

Official assets placed in `public/assets/`:
- `public/assets/noryvanta-logo-symbol.webp` — official Noryvanta symbol (transparent WebP)
- `public/assets/noryvanta-wordmark.webp` — official Noryvanta wordmark (transparent WebP)
- `public/assets/noryvanta-icon-192.png` / `noryvanta-icon-512.png` — derived square icons (`src/app/icon.png`)
- `public/images/hero-platform.webp` — bespoke light-mode hero architectural illustration

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your PostgreSQL connection string and a secure `SESSION_SECRET`:
```bash
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Push Database Schema & Seed Initial Data
Make sure PostgreSQL is running and the `noryvanta` database exists:
```sql
CREATE DATABASE noryvanta;
```
Then push the Prisma schema and seed:
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

> **Note:** The seed script inserts:
> - Default `SiteSetting` rows using explicit `[INSERT ...]` placeholders (marked **Pending Verification**).
> - All 10 core services.
> - Clearly labeled **DEMO / SAMPLE** tender records linking only to real official government portals (`eprocure.gov.in`, `gem.gov.in`, `mahatenders.gov.in`, `kppp.karnataka.gov.in`, `etender.up.nic.in`).
> - Sample Knowledge Centre articles, sample job openings, and editable legal policy templates (marked **Pending Legal Review**).
> - Initial admin & demo client accounts defined by `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` and `SEED_CLIENT_EMAIL` / `SEED_CLIENT_PASSWORD` in `.env`. **Change default passwords immediately after first login.**

### 4. Start Development Server
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Verification Commands
```bash
npm run typecheck
npm run lint
npm run build
```

---

## Key Routes

| Area | Route |
|------|-------|
| Homepage | `/` |
| About Us & Legal Info | `/about` |
| Core Services (All 10) | `/services`, `/services/[slug]` |
| Web & Mobile App Hub | `/services/web-mobile-development` |
| Solutions Overview | `/solutions` |
| Data Analytics & BI (Demo Charts) | `/solutions/data-analytics` |
| AI & SaaS Solutions | `/solutions/ai-saas` |
| Government Tender Portal | `/tenders`, `/tenders/[slug]` |
| Insights / Knowledge Centre | `/insights`, `/insights/[slug]` |
| Careers Portal | `/careers`, `/careers/[slug]` |
| Company Profile (PDF + Print) | `/company-profile` |
| Contact Us | `/contact` |
| Project Quote / Inquiry | `/quote` |
| Terms & Policies (All 8) | `/policies`, `/policies/[slug]` |
| Client Portal (Future-Ready) | `/client-portal/login`, `/client-portal` |
| Admin Console | `/admin/login`, `/admin` |
| SEO Sitemap & Robots | `/sitemap.xml`, `/robots.txt` |

---

## Security Architecture

- **Password hashing:** `bcryptjs` (cost 12).
- **Sessions:** Revocable PostgreSQL `Session` records with HMAC-SHA256 hashed tokens in `HttpOnly`, `SameSite=Lax`, `Secure` (prod) cookies.
- **RBAC:** `SUPER_ADMIN`, `ADMIN`, `EDITOR`, and `CLIENT` roles verified inside Server Components and API Route Handlers.
- **Validation & CSRF:** Zod schemas server-side, Origin-header CSRF check on mutations, honeypot fields, and sliding-window rate limiting (swap for Redis in multi-instance production).
- **File Uploads:** Extension + MIME allowlist + magic-byte verification, UUID storage keys outside `public/` (`./storage/uploads`), authorized download handler with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`.
- **Safe Markdown:** `react-markdown` with `skipHtml` and safe URL scheme filtering.
- **Audit Logging:** Every admin sign-in, mutation, publish, verify, and delete action is recorded in `AuditLog`.
- **HTTP Headers:** CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy` in `next.config.ts`.

---

## Documentation
- [Technical Audit & Architecture Blueprint](./documentation/TECHNICAL_AUDIT_AND_ARCHITECTURE.md)
- [Installation Guide](./INSTALLATION.md)
- [Environment Setup](./ENVIRONMENT_SETUP.md)
- [Database Setup](./DATABASE_SETUP.md) · [Migrations & Recovery](./DATABASE_MIGRATION.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [Security Policy & Audit Notes](./SECURITY.md)
- [Deployment Guide](./DEPLOYMENT.md)

## Production Deployment Notes

1. Provision a managed PostgreSQL database (Supabase, Neon, RDS, Railway, etc.).
2. Configure environment variables (`DATABASE_URL`, strong 32+ byte `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, optional `NEXT_PUBLIC_GA_MEASUREMENT_ID`, optional `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL`).
3. Replace in-memory rate limiting with Redis/Upstash if running multiple server instances or serverless functions.
4. Connect a transactional email provider (SMTP / Resend / SES) inside `/api/newsletter/subscribe` and form handlers for production verification emails and notifications.
5. Configure persistent object storage (S3 / R2) for `UPLOAD_STORAGE_DIR` if deploying to stateless/serverless hosts.
6. Run `prisma migrate deploy` before starting `next start`.
7. Complete legal review of all 8 policy templates, verify CIN/GSTIN/registered office details, and replace all `DEMO / SAMPLE` tenders, articles, and job openings in `/admin`.
