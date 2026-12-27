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
  - MIME + extension allowlist, magic-byte inspection, UUID filenames outside `public/` (`./storage/uploads` in local dev, native R2 bindings on Workers), safe `Content-Disposition: attachment` header sanitization, and `X-Content-Type-Options: nosniff`.
  - Default-private bucket routing (`src/lib/storage.ts`): `vault`, `resume`, `inquiry`, `client_doc`, `tender`, `rfp`, and any unknown category resolve strictly to `"private"`. Only `company_profile` and `public_tender_notice` may enter the public bucket. `getPublicAssetUrl()` returns `null` for any non-public category prefix.
  - Vault documents (`category="vault"`) are **never** public, enforce per-document `accessRoles`, log downloads in `AuditLog`, and use **fail-closed AES-256-GCM** encryption (`NV1` format) requiring a strictly validated 64-hex `VAULT_ENCRYPTION_KEY`. Missing or malformed keys throw `VaultEncryptionKeyError` and reject uploads with HTTP `503` — plaintext fallback is forbidden.

## Cloudflare Workers Rate-Limiting Architecture (Phase 3A.1 Design)

The current `checkRateLimit()` helper in `src/lib/security.ts` is an **in-memory sliding window per isolate**. On Cloudflare Workers, isolate memory resets on cold starts and is **not shared** across isolates or edge POPs. Do **not** rely on it as standalone production protection for login, OTP, password reset, uploads, or public forms.

| Option | Consistency / Accuracy | Latency & Cost | Verdict for NORYVANTA |
| :--- | :--- | :--- | :--- |
| **Cloudflare WAF Rate Limiting Rules** | Edge-POP / regional per IP/path, blocks floods **before** invoking Worker CPU | Zero Worker CPU overhead; basic rules on Free, expanded on Paid | **Required Layer 1** — protect `/api/auth/*`, `/api/upload`, `/api/inquiries`, `/api/careers/apply`, `/api/newsletter/subscribe` |
| **Durable Objects (DO)** | Strongly consistent single-threaded atomic counters globally per key (`account:purpose` or `ipHash`) | Low (~ms within region); requires Workers Paid plan | **Recommended Layer 2** — exact brute-force / OTP / password-reset lockouts across all POPs |
| **Workers KV** | Eventually consistent (~60 s propagation); non-atomic read-modify-write races | Cheap reads, poor write concurrency | **NOT recommended** for auth/OTP/security rate limits |

Note: `getClientIp()` now prefers Cloudflare's authoritative `cf-connecting-ip` edge header before falling back to `x-forwarded-for` / `x-real-ip`. Existing PostgreSQL-backed OTP attempt counters (`5`-attempt lockout, `60 s` resend cooldown, single-use hash consumption in `src/lib/otp.ts`) remain strongly consistent regardless of edge isolate topology.

## Malware Scanning Status & Workers-Compatible Quarantine Design

- **Current actual behavior:** `scanBufferForMalware()` in `src/lib/tender-engine.ts` returns `{ status: "unconfigured", scanner: "none" | "clamav_stub" }`. **No active antivirus scanning is running.** Cloudflare Workers cannot open raw TCP sockets to a local `clamd` daemon.
- **Affected upload paths & file types:** All categories accepted by `POST /api/upload` (`resume`, `inquiry`, `tender`, `public_tender_notice`, `company_profile`, `client_doc`, `vault`, `rfp`) and all allowed extensions (`.pdf`, `.doc`, `.docx`, `.png`, `.jpg`, `.jpeg`, `.webp`, up to `5–10 MB`).
- **Recommended Workers-compatible integration & quarantine workflow:**
  1. Write every newly uploaded object initially to a dedicated **`quarantine/` prefix** inside `noryvanta-private` with `scanStatus: "pending"` (never into `noryvanta-public` and never eligible for download until marked `"clean"`).
  2. Emit an R2 Event Notification → Cloudflare Queue → consumer calling an **HTTPS malware-scanning microservice** (e.g., containerized ClamAV REST wrapper behind private auth token / mTLS, or a commercial scanning API over TLS port 443) or external webhook callback.
  3. On `"clean"`, promote/copy object to final `private/<category>/` or `public/<category>/`, delete the `quarantine/` copy, update `UploadedFile.scanStatus = "clean"`, and audit log the transition.
  4. On `"infected"` or scan failure past retries, delete/retain isolated evidence per retention policy, keep download blocked (`403`), set `scanStatus = "infected"` (or `"failed"`), and alert administrators.
  5. Do **not** describe uploads as virus-scanned until this pipeline is provisioned and verified against EICAR test signatures in an authorized preview environment.

## Known Limitations & Production Requirements (Honest Disclosure)

1. **Dependency Advisories (`npm audit --omit=dev`):**
   - `zod <4.6.6` (GHSA-mrhx-c7xc-m3w5, High, CVSS 7.5) — upgrading to Zod v4 is scheduled as a separate planned migration because `@hookform/resolvers` and schema syntax change; array lengths in API schemas are explicitly bounded (`.max(...)`) as interim mitigation.
   - `prisma` / `@prisma/config` / `deepmerge-ts` / `effect` (High, build/CLI-time only) — not exposed to untrusted HTTP request paths.
2. **Active Malware Scanning:** Stub only (`scanStatus: "unconfigured"`). See quarantine design above.
3. **Shared Edge Rate Limiting:** In-memory `checkRateLimit()` is per-isolate only on Workers. Layer Cloudflare WAF Rate Limiting Rules + Durable Objects before production cutover.
4. **Workers CPU Budget:** `bcryptjs` cost factor `12` (`src/lib/security.ts`) exceeds the Cloudflare Workers Free `10 ms` CPU limit; production/preview requires Workers Paid (`30 s` default / `5 min` max CPU).
5. **Backups & Monitoring:** Schedule automated daily encrypted backups (and Neon PITR on Launch/Scale) plus uptime/error alerting before go-live.

## Vulnerability Reporting
Report suspected security issues privately to `support@noryvantaglobal.com`.
