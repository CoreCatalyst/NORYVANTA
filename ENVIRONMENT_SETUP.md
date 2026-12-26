# Environment Setup — NORYVANTA Platform

Copy `.env.example` to `.env` locally (never commit `.env` to Git).

| Variable | Required in Prod | Description |
|----------|------------------|-------------|
| `DATABASE_URL` | **Yes** | PostgreSQL URI (`postgresql://user:pass@host:5432/noryvanta?schema=public`). Add `?sslmode=require` on managed clouds, and optional pooling limits such as `&connection_limit=10&pool_timeout=15` (if using PgBouncer transaction mode, add `&pgbouncer=true`). |
| `SESSION_SECRET` | **Yes** | Random secret (32+ bytes hex). Production refuses fallback strings. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Canonical public URL (`https://noryvantaglobal.com`). Used for canonical tags, sitemap, robots, CSRF, and JSON-LD. |
| `NEXT_PUBLIC_SITE_NAME` | Optional | Public brand label (`NORYVANTA`). |
| `SEED_ADMIN_EMAIL` | Seed only | Initial `SUPER_ADMIN` email (change password immediately after first login). |
| `SEED_ADMIN_PASSWORD` | Seed only | Initial strong password for seeded admin account. |
| `SEED_CLIENT_EMAIL` | Seed only | Optional demo client email for staging/dev. |
| `SEED_CLIENT_PASSWORD` | Seed only | Optional demo client password (do not seed demo accounts in prod). |
| `UPLOAD_STORAGE_DIR` | Optional | Absolute path outside `public/` for uploads (defaults to `./storage/uploads`). |
| `VAULT_ENCRYPTION_KEY` | Recommended | 64 hex chars (32 bytes) for AES-256-GCM encryption of confidential Document Vault uploads. **Back up this key separately — losing it makes encrypted Vault files unrecoverable.** |
| `CLAMAV_HOST` / `CLAMAV_PORT` | Planned | Host/port for `clamd` malware scanning daemon (currently stubbed). |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` | Planned | Transactional email credentials for newsletter verification, forgot-password, and tender deadline emails. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 ID (`G-XXXXXXXXXX`). Loads only after visitor Cookie Consent. |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL` | Optional | Official Google Maps embed iframe URL (`https://www.google.com/maps/embed...`). |

## Environments
- **Development:** `.env` pointing to local PostgreSQL (`http://localhost:3000`).
- **Staging:** Separate DB, separate `SESSION_SECRET`, separate `VAULT_ENCRYPTION_KEY`, `NODE_ENV=production`.
- **Production:** Managed PostgreSQL with SSL, secrets injected via host secret manager (never stored in Git), `NODE_ENV=production`.
