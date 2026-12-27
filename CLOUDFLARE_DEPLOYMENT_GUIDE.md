# Cloudflare Deployment Guide — NORYVANTA

> **Important:** Do **not** deploy to production, modify live DNS, or purchase paid plans without explicit company-owner approval.

## Prerequisites
- Cloudflare account with **Workers Paid** plan (`$5/mo`) recommended for production CPU budgets, Hyperdrive unlimited queries, and Queues.
- Authenticated Wrangler CLI: `npx wrangler login` (never commit tokens).
- Neon PostgreSQL project (non-production branch for preview, separate production project/branch for prod).
- Two R2 buckets (`noryvanta-public`, `noryvanta-private`).
- Verified Brevo sender (`support@noryvantaglobal.com`) and `BREVO_API_KEY`.

## Staged Deployment Steps

### 1. Local OpenNext Build & Preview
```powershell
npm run cf:build
npm run cf:preview
```

### 2. Provision R2 Buckets & Hyperdrive (Once Approved)
```powershell
npx wrangler r2 bucket create noryvanta-public
npx wrangler r2 bucket create noryvanta-private
npx wrangler hyperdrive create noryvanta-db --connection-string="<NON_POOLED_NEON_APP_ROLE_URL>"
```
Copy only the generated Hyperdrive **ID** into `wrangler.jsonc` (never commit connection strings), then uncomment the `r2_buckets` and `hyperdrive` blocks.

### 3. Configure Worker Secrets (Preview / Production)
```powershell
npx wrangler secret put SESSION_SECRET
npx wrangler secret put VAULT_ENCRYPTION_KEY
npx wrangler secret put BREVO_API_KEY
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
```
*(Optional if using S3-compatible presigned URLs from outside Workers: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`.)*

### 4. Apply Migrations (Direct Owner URL — Never `db push` in Prod)
```powershell
$env:DATABASE_URL = "<MIGRATION_OWNER_DIRECT_URL>"
npx prisma migrate deploy
Remove-Item Env:DATABASE_URL
```

### 5. Deploy Preview First → Verify → Deploy Production
```powershell
npx wrangler deploy --env preview   # or deploy to workers.dev preview first
# Run full health, auth, R2, DB, and tender checks against the preview URL
npm run cf:deploy                  # only after acceptance checks & approval
```

### 6. Custom Domain Routing (After Approval)
Attach `noryvantaglobal.com`, `www.noryvantaglobal.com`, and `assets.noryvantaglobal.com` only after preview checks pass and DNS cutover is approved. See `DNS_AND_DOMAIN_CONFIGURATION.md`.
