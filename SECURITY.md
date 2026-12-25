# Security Policy & Audit Notes — NORYVANTA

**Brand:** NORYVANTA  
**Legal Entity:** Noryvanta Global Private Limited  
**Security Contact:** support@noryvantaglobal.com

---

## Implemented Controls

- **Authentication & Sessions:**
  - `bcryptjs` password hashing (cost factor `12`).
  - Revocable PostgreSQL-backed sessions with HMAC-SHA256 hashed tokens in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies.
  - `SESSION_SECRET` required in production (`src/lib/security.ts` refuses hardcoded fallback secrets when `NODE_ENV === "production"`).
  - Authenticated password change (`POST /api/auth/change-password`) enforces complexity rules and immediately revokes all other active sessions.
  - Dual brute-force rate limiting on `POST /api/auth/login` (per-IP **and** per-account email).
- **Authorization (RBAC):**
  - 10-role matrix enforced server-side via `src/lib/permissions.ts` (`SUPER_ADMIN`, `DIRECTOR`, `ADMIN`, `TENDER_MANAGER`, `TENDER_EXECUTIVE`, `FINANCE_MANAGER`, `DOCUMENT_MANAGER`, `VIEWER`, `EDITOR`, `CLIENT`).
  - Explicit permission checks prevent privilege escalation (e.g., `VIEWER`/`EDITOR`/`TENDER_EXECUTIVE` cannot delete tenders/articles/jobs/inquiries, cannot read customer inquiries, cannot approve bids, and cannot read financial bid values).
  - User role changes and deactivations revoke target sessions immediately; self-lockout and non-`SUPER_ADMIN` promotion to `SUPER_ADMIN` are blocked.
- **Application Security:**
  - Strict Zod validation and JSON body size cap (`512 KB`) via `parseJsonBody()` / `handleApiError()` across API routes (zero stack trace leakage).
  - `Origin` + `Referer` + `Sec-Fetch-Site` CSRF checks on all state-changing routes.
  - `safeJsonLd()` escapes `<`, `>`, `&`, `\u2028`, `\u2029` inside all `<script type="application/ld+json">` tags.
  - `react-markdown` with `skipHtml` and safe URL scheme filtering.
  - HTTPS-only validation for all external social profile URLs and Google Maps directions URLs.
  - Security headers in `next.config.ts`: `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`.
- **File Upload & Document Vault:**
  - MIME + extension allowlist, magic-byte inspection, UUID filenames outside `public/` (`./storage/uploads`), safe `Content-Disposition: attachment` header sanitization, and `X-Content-Type-Options: nosniff`.
  - Vault documents (`category="vault"`) are **never** public, enforce per-document `accessRoles`, log downloads in `AuditLog`, and use **AES-256-GCM** encryption at rest when `VAULT_ENCRYPTION_KEY` (64 hex chars) is configured.

## Known Limitations & Production Requirements (Honest Disclosure)

1. **Dependency Advisories (`npm audit --omit=dev`):**
   - `zod <4.6.6` (GHSA-mrhx-c7xc-m3w5, High, CVSS 7.5) — upgrading to Zod v4 is scheduled as a separate planned migration because `@hookform/resolvers` and schema syntax change; array lengths in API schemas are explicitly bounded (`.max(...)`) as interim mitigation.
   - `prisma` / `@prisma/config` / `deepmerge-ts` / `effect` (High, build/CLI-time only) — not exposed to untrusted HTTP request paths.
2. **Active Malware Scanning:** ClamAV daemon integration (`CLAMAV_HOST`) is currently a stub returning `scanStatus: "unconfigured"`. Do not claim files are virus-scanned until `clamd` is wired and tested in production.
3. **Multi-Instance Rate Limiting:** Current sliding-window rate limiter is in-memory per Node process. Replace with Redis/Upstash before running multiple containers or serverless instances.
4. **MFA & Password Reset Email:** TOTP MFA for privileged roles and email-based forgot-password reset require transactional SMTP/Resend credentials and are not yet active.
5. **Backups & Monitoring:** Schedule automated daily encrypted `pg_dump` backups and uptime/error alerting before go-live.
6. **File Storage on Serverless:** `./storage/uploads` requires persistent disk on VPS/Docker/Railway. Move to private S3/Cloudflare R2 before deploying to ephemeral/serverless hosts.

## Vulnerability Reporting
Report suspected security issues privately to `support@noryvantaglobal.com`.
