# Security and Backup Policy — NORYVANTA

## Application Security Controls
- **Authentication & Sessions:** `HttpOnly`, `SameSite=Lax`, `Secure` (production) opaque tokens stored solely as HMAC-SHA256 hashes in PostgreSQL `Session`; 7-day expiry; instant revocation (single, other devices, all devices, password reset/change, role change, deactivation).
- **RBAC:** Server-side `requirePermission(...)` / `requireAdmin()` / `requireStaff()` checks across all admin, tender-ops, file, and security routes.
- **OTP & 2FA:** CSPRNG 6-digit codes, scoped HMAC-SHA256 hashes (`purpose:email:code`), 5-minute TTL, single-use atomic consume, 60s resend cooldown, 5 attempts → 15-minute lockout, account + IP rate limits. Zero hardcoded or bypass OTPs.
- **Google OAuth:** PKCE `S256`, single-use DB-backed `state`, server-side ID token verification (`aud`, `iss`, `exp`, `email_verified`), scopes limited to `openid email profile`, zero stored OAuth tokens, automatic email linking disabled, safe unlink requiring local password.
- **Encryption & Storage:** Public/private bucket separation enforced by `resolveVisibilityForCategory()`; Vault files encrypted with AES-256-GCM (`NV1` magic + 12-byte random IV + 16-byte auth tag). `VAULT_ENCRYPTION_KEY` stored only in secret manager — never in R2 or Git.
- **Key Rotation & Recovery:** Before rotating `VAULT_ENCRYPTION_KEY`, adopt versioned header (`NV2:<keyId>`), keep old key read-only during re-encryption batch, verify checksums, then retire old key. Maintain encrypted offline key escrow; key loss renders Vault ciphertext permanently unrecoverable.
- **Edge & HTTP Hardening:** HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, CSP, CSRF Origin/Referer/`Sec-Fetch-Site` check, `safeJsonLd` escaping, `parseJsonBody` 512 KB cap, audit logs with redacted secrets.
- **Known Follow-Ups:** Replace per-isolate in-memory rate limiter with Cloudflare Rate Limiting / Durable Objects / Upstash Redis for multi-POP enforcement; upgrade `zod` v3 → v4 (`GHSA-mrhx-c7xc-m3w5`); wire malware scanning microservice.

## Backup & Disaster Recovery Policy
1. **PostgreSQL (Neon):** Enable continuous WAL history/PITR retention appropriate to plan tier + run scheduled weekly logical `pg_dump -Fc` exports stored encrypted off-platform.
2. **Pre-Migration Rule:** Always run `pg_dump -Fc` + `pg_restore --list` verification + test restore into an isolated scratch branch before any production DDL.
3. **R2 Objects:** Maintain off-site encrypted backup of critical private Vault & original statutory documents (COI, GST). Never rely solely on one bucket.
4. **Restore Drills:** Quarterly test restore of PostgreSQL dump + verify row counts, admin login, and decryption of a sample Vault object.
5. **Secrets Escrow:** Maintain offline encrypted backup of `VAULT_ENCRYPTION_KEY`, `SESSION_SECRET`, and recovery access to Cloudflare, Neon, Brevo, and Google Cloud.
