# Production Environment Variables — NORYVANTA

All real secrets must be stored strictly in **Cloudflare Worker Secrets** (`npx wrangler secret put <NAME>`) or your gitignored local `.env` / `.dev.vars`. **Never commit secrets to `.env.example`, `wrangler.jsonc`, docs, or Git.**

| Variable | Dev | Preview | Production | Storage Location | Purpose |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | Required | Optional* | Optional* | `.env` / CI | PostgreSQL URI (local Docker `127.0.0.1:5433` in dev; direct Neon URI in CI). *On Workers, `HYPERDRIVE` binding supplies runtime connection.* |
| `DIRECT_URL` | Optional | Migrations | Migrations | CI / Secret | Non-pooled owner PostgreSQL URI used solely for `prisma migrate deploy`. |
| `SESSION_SECRET` | Required | Required | Required | Worker Secret | Random 32+ byte hex key for session token HMAC, OTP HMAC, IP hashing, and 2FA pending cookie signing. |
| `VAULT_ENCRYPTION_KEY` | Recommended | Required | Required | Worker Secret | 64 hex chars (256-bit) AES-256-GCM key for confidential Document Vault files. **Back up offline separately; never store in R2.** |
| `AUTH_SECRET` | Optional | Optional | Optional | Worker Secret | Reserved alias only if adding external auth libraries (current app uses `SESSION_SECRET`). |
| `BREVO_API_KEY` | Optional | Recommended | **Required (Workers)** | Worker Secret | Brevo HTTPS transactional API key (`POST https://api.brevo.com/v3/smtp/email` over port `443`). |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASSWORD` | Local/Node | Fallback | Fallback | `.env` | Nodemailer SMTP transport (`smtp-relay.brevo.com:587`) used on local Node.js when `BREVO_API_KEY` is unset. |
| `SMTP_FROM` | Required (email) | Required | Required | `wrangler.jsonc` var / `.env` | Verified sender (`NORYVANTA <support@noryvantaglobal.com>`). |
| `GOOGLE_CLIENT_ID` | Optional | Optional | Required for OAuth | Worker Secret | Google Cloud OAuth 2.0 Web Client ID. |
| `GOOGLE_CLIENT_SECRET` | Optional | Optional | Required for OAuth | Worker Secret | Google Cloud OAuth 2.0 Web Client Secret. |
| `GOOGLE_REDIRECT_URI` | Optional | Preview URL | `https://noryvantaglobal.com/api/auth/oauth/google/callback` | Var / `.env` | Must match Google Cloud Console Authorized Redirect URIs **including full callback path**. |
| `R2_PUBLIC_BUCKET` / `R2_PRIVATE_BUCKET` | — | Binding | Binding | `wrangler.jsonc` | Native Cloudflare Workers R2 bucket bindings (preferred; no static keys). |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_ENDPOINT` | Optional | Optional | Optional | Secret | Only needed for S3-compatible R2 API access outside Workers or presigned URLs. |
| `R2_BUCKET_NAME` / `R2_PUBLIC_BUCKET_NAME` | Optional | `noryvanta-private` / `noryvanta-public` | Same | Var | Bucket names (`noryvanta-private` / `noryvanta-public`). |
| `R2_PUBLIC_DOMAIN` | Optional | `https://assets.noryvantaglobal.com` | Same | Var | Custom domain for **public** bucket only. |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Preview URL | `https://noryvantaglobal.com` | Var | Canonical URL, sitemap, robots, CSRF origin check, OAuth fallback base. |
| `NEXT_PUBLIC_SITE_NAME` | `NORYVANTA` | `NORYVANTA` | `NORYVANTA` | Var | Public brand name. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Optional | Optional | Var | GA4 ID (loads only after cookie consent). |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL` | Optional | Optional | Optional | Var | Official Google Maps embed URL. |
| `UPLOAD_STORAGE_DIR` | `./storage/uploads` | Unused on R2 | Unused on R2 | `.env` | Local Node dev fallback only. |
| `CLAMAV_HOST` / `CLAMAV_PORT` | Optional | Planned | Planned | Secret/Var | External malware scanner integration (currently stubbed `"unconfigured"`). |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_CLIENT_EMAIL` / `SEED_CLIENT_PASSWORD` | Seed only | Never in prod | Never in prod | Local `.env` | Initial dev seed only; never seed demo accounts in production. |

> **Security Alert:** Never place real credentials inside `.env.example` (which is tracked by Git). Keep secrets strictly in `.env`, `.dev.vars`, or `wrangler secret put`.
