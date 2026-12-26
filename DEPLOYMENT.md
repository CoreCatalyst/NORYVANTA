# Deployment Guide — NORYVANTA Platform

## Environments
| Environment | Purpose | `NODE_ENV` | Suggested Domain |
|-------------|---------|------------|------------------|
| Development | Local feature work | `development` | `http://localhost:3000` |
| Staging / Testing | Pre-release QA | `production` | `staging.noryvantaglobal.com` |
| Production | Live public platform | `production` | `https://noryvantaglobal.com` |

## Recommended Hosting
This application is a **Next.js 16 (Node.js) + PostgreSQL** platform and should **not** be deployed to legacy PHP-only shared cPanel hosting.

Recommended options:
1. **VPS (Ubuntu 24.04) + Docker or PM2 + Nginx/Caddy (TLS)** — full control, isolated Vault volume, optional ClamAV container.
2. **Railway / Render** — managed Node container + managed PostgreSQL + persistent disk/S3 bucket.
3. **Vercel + Managed PostgreSQL (Neon/Supabase) + Private S3/R2** — zero-ops frontend/API scaling; replace local `UPLOAD_STORAGE_DIR` with S3/R2 before going live on serverless hosts.

## Production Deployment Steps (VPS / Node Host)
1. Provision PostgreSQL and configure `.env` (never commit `.env`):
   - Strong random `SESSION_SECRET` (32+ bytes hex)
   - Strong random `VAULT_ENCRYPTION_KEY` (64 hex chars for AES-256-GCM)
   - `NEXT_PUBLIC_SITE_URL="https://noryvantaglobal.com"`
   - Configure `SMTP_*` (required for live OTP delivery), optional `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, and optional `CLAMAV_HOST` for active malware scanning.
2. Start PostgreSQL (`docker compose up -d --wait postgres` for local Docker PG 18; use `postgres:5432` as hostname if Next.js runs in the same Compose network, or `127.0.0.1:5433` when running Next.js on the Windows host).
3. Install dependencies, run migrations as the migration/owner role, and build:
   ```bash
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   npm run build
   ```
3. Start the production server under PM2 or systemd:
   ```bash
   npm run start
   ```
4. Place **Nginx** or **Caddy** in front with HTTPS (Let's Encrypt), `client_max_body_size 15M`, and proxy to `http://127.0.0.1:3000`.
5. Configure DNS (`A`/`CNAME` pointing `noryvantaglobal.com` and `www` to your host).
6. Verify `/api/health` returns HTTP `200` with `{"ok":true,"status":"ok","databaseConnected":true,"schemaReady":true}` (it returns HTTP `503` when unconfigured, unreachable, or unmigrated).

## Pre-Launch Checklist
- [ ] Replace default seeded admin & client passwords immediately.
- [ ] Verify MCA Certificate of Incorporation CIN and update `/admin` → Settings & SEO.
- [ ] Have qualified legal counsel review all 8 templates under `/policies`.
- [ ] Replace or archive all `DEMO / SAMPLE` tenders, articles, and job openings.
- [ ] Upload official Company Profile PDF via `/admin` → Company PDF.
- [ ] Enable automated PostgreSQL backups and test restore.
- [ ] Switch in-memory rate limiting to Redis/Upstash if running multiple instances.
