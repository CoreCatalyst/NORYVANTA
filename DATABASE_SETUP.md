# Database Setup — NORYVANTA Platform

## Engine
- **PostgreSQL** (`15+` recommended; `postgresql-x64-18` runs locally on Windows).
- **ORM:** Prisma `6.19.x` (`prisma/schema.prisma`).

## 1. Create the Database
Connect via `psql` or pgAdmin and execute:
```sql
CREATE DATABASE noryvanta;
```

## 2. Configure `DATABASE_URL`
In `.env`:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/noryvanta?schema=public"
```
For managed providers (Neon / Supabase / RDS), append `?sslmode=require` as instructed by the provider.

## 3. Generate Client, Push Schema & Seed
```bash
npm run db:generate
npm run db:push
npm run db:seed
```
For production schema evolution, use versioned migrations:
```bash
npx prisma migrate dev --name init
# In production:
npx prisma migrate deploy
```

## 4. Schema Overview
- **Identity & Security:** `User` (10 RBAC roles), `Session` (revocable token hashes), `AuditLog`, `UploadedFile`
- **Corporate CMS:** `SiteSetting`, `CompanyProfileAsset`, `Service`, `Article`, `LegalPolicy`, `NewsletterSubscriber`
- **Careers & Leads:** `JobPosting`, `JobApplication`, `Inquiry`
- **Government Tender Participation:** `GovernmentTender` (13-stage pipeline + eligibility + bid/quoted/awarded/EMD fields), `TenderDocument`, `TenderUpdate`, `CompanyEligibilityProfile`, `TenderBidEvaluation`, `TenderChecklistItem`, `VaultDocument`, `TenderNotification`
- **Private NORYVANTA Procurement (Separate):** `ProcurementNotice`, `VendorInquiry`, `Vendor`
- **Client Portal:** `ClientProject`, `ClientDocument`, `ClientProjectUpdate`, `SupportTicket`

## 5. Automated Backups (Recommended Production Practice)
Schedule daily encrypted backups:
```bash
pg_dump "$DATABASE_URL" | gzip > "noryvanta_$(date +%F).sql.gz"
```
Store backups outside the application server and test restore procedures quarterly.
