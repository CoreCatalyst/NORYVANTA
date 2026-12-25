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

## 2. Applying Schema Changes
### Local / First-Time Dev Database
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### Production (Versioned Migrations)
Generate a migration commit locally (against a dev DB):
```bash
npx prisma migrate dev --name descriptive_change_name
```
Commit `prisma/migrations/**` to Git. On production deploy:
```bash
npx prisma migrate deploy
```

## 3. Safe Rollback Procedure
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
- Note: No `prisma/migrations/` folder is committed yet because PostgreSQL credentials are not yet configured in this environment. Generate the baseline migration once `DATABASE_URL` is set.
