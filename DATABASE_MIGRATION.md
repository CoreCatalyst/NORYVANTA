# Database Migration & Recovery Guide — NORYVANTA

## Golden Rules
1. Never run `prisma migrate reset` or `prisma db push --force-reset` against production.
2. Always capture a verified PostgreSQL backup before applying schema changes in production.
3. Additive changes (new nullable columns, new tables, new indexes) are safest and allow zero-downtime rollback.

## 1. Pre-Migration Backup
```bash
pg_dump "$DATABASE_URL" -Fc -f "backup_noryvanta_$(date +%Y%m%d_%H%M%S).dump"
```
Verify the dump is readable:
```bash
pg_restore --list backup_noryvanta_*.dump | head -n 20
```

## 2. Docker PostgreSQL 18 & Schema Migrations
Local Docker Compose (`docker-compose.yml`) runs official **`postgres:18-alpine`** as container `noryvanta-postgres` with:
- Persistent named volume: `noryvanta-postgres-data` mounted at `/var/lib/postgresql` (PostgreSQL 18 layout).
- Loopback-only published port: `127.0.0.1:${POSTGRES_PORT:-5433}:5432` (avoids colliding with a Windows host PostgreSQL on `5432`).
- Internal bridge network: `noryvanta-internal` (use hostname `postgres:5432` when running Next.js inside Docker Compose; use `127.0.0.1:5433` when running Next.js on Windows).
- `scram-sha-256` authentication enforced on both host and local connections.
- Least-privilege runtime role (`APP_DB_USER`, e.g., `noryvanta_app`) created by `docker/postgres/init/01-create-app-user.sh` (`NOSUPERUSER NOCREATEDB NOCREATEROLE`, pure DML grants on `public`).

Migrations committed in `prisma/migrations/`:
1. `20261226000000_init` — baseline corporate platform & tender participation schema.
2. `20261226181500_admin_oauth_otp_security` — additive admin username/security fields, `OAuthAccount`, `OAuthState`, `OtpChallenge`, `PendingEmailChange`, `LoginEvent`, and session tracking columns.

### First-Time Empty Database (Recommended)
Run migrations as the **migration/owner role** (`POSTGRES_USER`, e.g. `noryvanta_admin`), then grant DML if adding tables manually and seed with `npx prisma db seed`:
```bash
docker compose up -d --wait postgres
# Set DATABASE_URL temporarily to the owner role for DDL deployment:
npx prisma migrate deploy
npm run db:generate
npx prisma db seed
```

### Existing Database Previously Created with `prisma db push`
Do **not** reset or drop tables. Baseline the existing schema first, verify no pending drift, and then deploy future migrations:
```bash
npx prisma migrate resolve --applied 20261226000000_init
npx prisma migrate status
```

### Subsequent Schema Changes (Dev → Prod)
Generate a migration commit locally (against a dev DB):
```bash
npx prisma migrate dev --name descriptive_change_name
```
Commit `prisma/migrations/**` to Git. On production deploy:
```bash
npx prisma migrate deploy
```

## 3. Required PostgreSQL Permissions
- **Migration role (deploy only):** `CONNECT` on the database, `USAGE, CREATE` on schema `public` (and database `CREATE` when migrations emit `CREATE SCHEMA IF NOT EXISTS "public"`).
- **Runtime app role (least privilege):** `CONNECT` on the database, `USAGE` on schema `public`, and `SELECT, INSERT, UPDATE, DELETE` on application tables (plus `USAGE, SELECT` on sequences). No superuser, database-creation, or DDL privileges.

## 4. Safe Rollback Procedure
If a deployment fails after migration:
1. Roll back application container/build to the previous release commit.
2. For destructive or incompatible data changes, restore from the pre-migration dump into a fresh database, verify counts, and swap `DATABASE_URL`:
   ```bash
   pg_restore --clean --if-exists --no-owner -d "$NEW_DATABASE_URL" backup_noryvanta_*.dump
   ```

## 4. Schema Integrity Notes
- `GovernmentTender.referenceNumber`, `GovernmentTender.slug`, `Article.slug`, `Service.slug`, `JobPosting.slug`, `LegalPolicy.slug`, `ProcurementNotice.referenceCode`, `User.email`, `Session.tokenHash`, `UploadedFile.storageKey` carry unique constraints.
- Foreign-key cascades are scoped intentionally (`Session` → `User`, `TenderChecklistItem` → `GovernmentTender`, `VaultDocument` → `UploadedFile`); `Article.author`, `Inquiry.attachment`, and `JobApplication.resumeFile` use `SetNull` so business records survive account/file cleanup.
- `AuditLog.actor` uses `SetNull` to preserve audit history even if a user record is deleted.
- The baseline migration `prisma/migrations/20261226000000_init/migration.sql` is committed and ready to apply once `DATABASE_URL` is configured (or baselined via `prisma migrate resolve --applied` on an existing DB).
