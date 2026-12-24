# Installation Guide — NORYVANTA Platform

## Prerequisites
- **Node.js** `20.x` or `22.x` / `24.x` (verified on `v24.20.0`)
- **npm** `10+` (verified on `11.19.0`)
- **PostgreSQL** `15+` (PostgreSQL 18 detected locally)
- **Git**

## 1. Clone the Repository
```bash
git clone https://github.com/CoreCatalyst/NORYVANTA.git
cd NORYVANTA
```

## 2. Install Dependencies
```bash
npm install
```

## 3. Configure Environment Variables
```bash
cp .env.example .env
```
Set at minimum:
- `DATABASE_URL` — PostgreSQL connection URI
- `SESSION_SECRET` — generate via `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — change defaults immediately after first sign-in
- Optional: `VAULT_ENCRYPTION_KEY` (64 hex chars for AES-256-GCM Vault file encryption), `SMTP_*`, `CLAMAV_HOST`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL`.

## 4. Initialize Database
See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for full details:
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

## 5. Run Development Server
```bash
npm run dev
```
Visit `http://localhost:3000`.

## 6. Verification Commands
```bash
npm run lint
npm run typecheck
npm run build
```
