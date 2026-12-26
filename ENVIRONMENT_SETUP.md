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
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASSWORD` / `SMTP_FROM` | **Yes (for OTP)** | Transactional SMTP credentials (via `nodemailer`). **Required** for OTP email changes, password change OTP, Forgot Password recovery, and 2FA login codes. Unconfigured SMTP safely refuses OTP requests instead of issuing fake codes. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REDIRECT_URI` | Optional | Google Cloud Console OAuth 2.0 Web Client credentials (PKCE S256 + single-use DB state). Authorized redirect URI: `<SITE_URL>/api/auth/oauth/google/callback`. |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_PORT` / `APP_DB_USER` / `APP_DB_PASSWORD` | Docker local | Used by `docker-compose.yml` to bootstrap `noryvanta-postgres` (`postgres:18-alpine`) with SCRAM-SHA-256 and least-privilege `noryvanta_app`. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 ID (`G-XXXXXXXXXX`). Loads only after visitor Cookie Consent. |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL` | Optional | Official Google Maps embed iframe URL (`https://www.google.com/maps/embed...`). |

## Google Cloud OAuth 2.0 Setup (When Enabling Admin OAuth)
1. In Google Cloud Console → APIs & Services → OAuth consent screen, configure your app name, support email (`support@noryvantaglobal.com`), and authorized domain (`noryvantaglobal.com`).
2. Create an **OAuth Client ID** of type **Web application**.
3. Add Authorized Redirect URIs:
   - Local: `http://localhost:3000/api/auth/oauth/google/callback`
   - Production: `https://noryvantaglobal.com/api/auth/oauth/google/callback`
4. Place `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` into `.env` (never commit them).
5. Sign in with your local admin account first and click **Link Google Account** inside `/admin` → **Users & Security** (automatic email-based linking is intentionally disabled to prevent account takeover).

## Environments
- **Development:** `.env` pointing to local PostgreSQL (`http://localhost:3000`).
- **Staging:** Separate DB, separate `SESSION_SECRET`, separate `VAULT_ENCRYPTION_KEY`, `NODE_ENV=production`.
- **Production:** Managed PostgreSQL with SSL, secrets injected via host secret manager (never stored in Git), `NODE_ENV=production`.
