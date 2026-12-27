# Production PostgreSQL Migration Plan (Neon + Hyperdrive)

> **Golden Rule:** Never drop, reset, or run `prisma migrate reset` / `prisma db push` on production or existing databases. Keep the source Docker PostgreSQL 18 database intact until production acceptance is complete.

## Provider Comparison: Neon (Preferred) vs Supabase Pro

| Capability | Neon (Launch / Scale) — Preferred | Supabase Pro |
| :--- | :--- | :--- |
| Pricing Model | `$0` base; usage-based (`$0.106/CU-hr` Launch, `$0.222/CU-hr` Scale, `$0.35/GB-mo` storage) | `$25/mo` base (includes `$10` compute credit, `8 GB` disk, `100 GB` storage) |
| Idle Behavior | Free tier suspends after 5 min idle; Launch/Scale configurable always-on | Free pauses after 7 days; Pro always-on |
| Backups & PITR | Continuous WAL copy-on-write history; instant branching/restore to any second within retention window (extra history billed separately ~$0.20/GB-mo) | Daily backups with 7-day retention included; PITR is a paid add-on |
| Branching / Staging | Native instant DB branches (ideal for preview testing) | Branching available as paid add-on |
| Hyperdrive Compatibility | **Native** — use **non-pooled direct Neon endpoint** with Hyperdrive (avoid double-pooling with Neon PgBouncer) | Compatible — use direct non-pooled port `5432` endpoint with Hyperdrive |
| Compliance / SLA | SOC 2, HIPAA, IP allowlists, private networking & SLA on Scale tier | SOC 2, HIPAA, SSO on higher tiers |

## Prisma 6.19.3 + Hyperdrive Architecture
- **Runtime (Workers):** Request-scoped `PrismaClient` via `@prisma/adapter-pg@6.19.3` + `pg.Pool` connected to `env.HYPERDRIVE.connectionString` (bypassing Neon's built-in PgBouncer to prevent double pooling).
- **Migrations (CI / Operator Only):** Direct owner connection (`MIGRATION_DATABASE_URL`) running `npx prisma migrate deploy` — never through Hyperdrive.
- **Role Separation:**
  - `noryvanta_owner` / migration role: `CONNECT`, `USAGE, CREATE` on `public`, database `CREATE` only during initial schema bootstrap.
  - `noryvanta_app` / runtime role (configured in Hyperdrive): `NOSUPERUSER NOCREATEDB NOCREATEROLE`, pure `SELECT, INSERT, UPDATE, DELETE` on application tables and `USAGE, SELECT` on sequences. **Never** run schema migrations (`prisma migrate deploy`, DDL) through the runtime role or through Hyperdrive.
- **Preview Isolation:** Preview Hyperdrive (`noryvanta-preview-hd`) must bind **only** to a separate Neon preview database/branch (`noryvanta-preview`) using synthetic test data and its own `noryvanta_preview_app` role — **never** to production credentials or customer data.
- **Query Caching Disabled (Mandatory for Auth / RBAC / Read-After-Write Safety):**
  - Hyperdrive caches eligible `SELECT` responses globally unless explicitly disabled. Stale reads on authentication sessions, revoked tokens, OTP attempt counts, permission checks, password resets, or post-write admin edits would cause serious security and correctness bugs.
  - Configure the Hyperdrive resource with caching disabled (`--caching-disabled` in Wrangler or `caching.disabled: true` in dashboard/API) so every read reflects authoritative PostgreSQL state while still gaining Hyperdrive's global connection pooling.
  - If read caching is ever evaluated later for purely public read-only catalog queries (e.g., published articles), bind a **separate** read-only Hyperdrive config dedicated solely to non-sensitive public tables; never enable caching on the primary auth/app binding.
- **Transaction & Prisma Safety:**
  - Hyperdrive operates in **transaction pooling mode** — avoid session-scoped SQL (`SET` variables, advisory session locks, persistent cross-request prepared statements).
  - Cap Hyperdrive `origin_connection_limit` safely below Neon's max connection ceiling (e.g., `5–10` in preview) and keep `new PrismaPg({ connectionString: hyperdriveUrl, max: 5 })` request-scoped (`src/lib/prisma.ts`).
- **TLS:** Always require encrypted connections (`?sslmode=require`) to managed PostgreSQL.

## Safe Non-Destructive Migration Procedure
1. **Start source DB & capture full backup** (custom format):
   ```powershell
   pg_dump "$SOURCE_ADMIN_URL" -Fc -f "backup_noryvanta_$(Get-Date -Format yyyyMMdd_HHmmss).dump"
   pg_restore --list backup_noryvanta_*.dump | Select-Object -First 30
   ```
2. **Test restore** into a separate empty scratch database and verify table/row counts.
3. **Apply existing Prisma migrations** to destination (empty Neon DB):
   ```powershell
   $env:DATABASE_URL = "$NEON_OWNER_DIRECT_URL"
   npx prisma migrate deploy
   npx prisma migrate status
   ```
   Committed migrations preserved intact: `20261226000000_init`, `20261226181500_admin_oauth_otp_security`.
4. **Migrate data (data-only, preserving schema & `_prisma_migrations`):**
   ```powershell
   pg_restore --data-only --disable-triggers --no-owner -d "$NEON_OWNER_DIRECT_URL" backup_noryvanta_*.dump
   ```
5. **Verify row counts & relationships** across `User`, `SiteSetting`, `Service`, `GovernmentTender`, `Article`, `JobPosting`, `LegalPolicy`, `AuditLog`, `UploadedFile`, `VaultDocument`.
6. **Grant least-privilege runtime DML** to `noryvanta_app` and point Hyperdrive strictly at `noryvanta_app` (direct non-pooled Neon URL).
7. **Verify `/api/health`**, login, RBAC, and tender flows on the preview Worker before approving cutover.
8. **Keep original Docker DB intact** as cold rollback source until post-cutover acceptance completes.
