# Deployment Rollback Guide — NORYVANTA

> **Never execute destructive database rollbacks (`DROP`, `TRUNCATE`, `prisma migrate reset`) during an incident.**

## 1. Application Rollback (Cloudflare Workers)
Cloudflare Workers keeps previous immutable deployments. To roll back instantly (zero DB mutation):
```powershell
npx wrangler deployments list
npx wrangler rollback <PREVIOUS_DEPLOYMENT_ID>
```
Or revert via Git commit and re-run `npm run cf:build && npm run cf:deploy`.

## 2. DNS / Traffic Rollback
- If switching back to the prior hosting target during cutover, revert the `A` / `CNAME` / Worker route in Cloudflare DNS (or point GoDaddy nameservers back to prior authoritative NS if within early cutover window).
- Never alter MX, SPF, DKIM, or `_dmarc` records during an application rollback.

## 3. R2 Storage Rollback
- Previous public PDFs/images remain under unique immutable keys unless explicitly deleted.
- Keep local `storage/` intact until post-cutover verification succeeds.

## 4. Database Rollback (Safe, Additive-First)
1. First roll back the Worker deployment (additive migrations leave old releases compatible).
2. Only if data corruption occurred:
   - **On Neon:** Instantly create a recovery branch at the last known-good timestamp (PITR), verify row counts & integrity, then repoint Hyperdrive after owner approval — keeping the broken branch preserved for forensics.
   - **From `pg_dump`:** Restore into a **fresh** database (`pg_restore --no-owner -d "$NEW_DB_URL" backup.dump`), verify counts and app login, then swap Hyperdrive.
3. Preserve the original Docker PostgreSQL 18 container (`noryvanta-postgres`) intact until final post-cutover acceptance completes.
