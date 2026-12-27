# Production Test Report — NORYVANTA Cloudflare Phase 2 Prep

Date: 2026-12-28  
Scope: Safe Phase 2 code preparation and local verification (**no** production resources created, **no** live DNS changed, **no** production deployment, **no** database modified).

## Test Matrix

| Check | Result | Details |
| :--- | :--- | :--- |
| Phase 1 Audit Exit Code `1` Investigation | **EXPLAINED** | Command `docker ps --filter "name=noryvanta-postgres" ...` exited `1` because Docker Desktop engine was stopped (`dockerDesktopLinuxEngine` pipe not found). External environment status — not an app code failure. |
| `.env.example` Unstaged Diff Inspection | **ALERT — PRESERVED** | Pre-existing unstaged edit (`9 insertions, 9 deletions`) contains real-looking credentials inside tracked `.env.example` (NOT printed, NOT modified, NOT committed) and `GOOGLE_REDIRECT_URI="https://www.noryvantaglobal.com"` (missing `/api/auth/oauth/google/callback`). Move secrets to gitignored `.env`, restore `.env.example` to placeholders, and consider rotating credentials. |
| `npx prisma validate` | **PASSED** | `The schema at prisma\schema.prisma is valid` (existing schema & both migrations preserved). |
| `npx eslint src scripts open-next.config.ts --quiet` | **PASSED** | `0` errors, `0` warnings (`ESLINT_CLEAN`). |
| `npx tsc --noEmit` | **PASSED** | `0` errors (`TSC_CLEAN`). |
| `test_phase2_cloudflare.ts` (`5/5`) | **PASSED** | Strict public/private category separation (`vault`/`resume`/`inquiry`/`client_doc` locked to `private`), key path traversal rejection, `R2_PUBLIC_DOMAIN` URL builder, nested storage round-trip + AES-256-GCM `NV1` encrypt/decrypt + tamper rejection, Brevo HTTPS API (`https://api.brevo.com/v3/smtp/email`) + `401`/`429`/`400`/`500` error mapping with zero key leak, and `@prisma/adapter-pg@6.19.3` `PrismaClient` instantiation. *(Caught and fixed a real nested-directory `mkdir` bug during this test.)* |
| `test_prod_readiness.ts` (`24/24`) | **PASSED** | Existing security, CSRF, JSON-LD XSS escaping, rate-limit, magic bytes, RBAC matrix, social URL, tender eligibility, and Zod validation assertions all passed. |
| Standard Next.js Build (inside OpenNext build) | **PASSED** | `next build` compiled cleanly (`94s`, TypeScript `64s`, `44/44` routes). *(Expected unreachable-DB warnings during static generation because Docker Desktop is stopped.)* |
| `npm run cf:build` (OpenNext bundle step) | **BLOCKED (Windows)** | OpenNext warned Windows is not fully supported and failed at `copyTracedFiles.js:239` with `EPERM: operation not permitted, symlink` for `@prisma/client`. Requires **WSL2**, **Linux CI (GitHub Actions)**, or **Windows Developer Mode** to create symlinks during bundle generation. |
| `npm run cf:preview` (Local `workerd` runtime) | **BLOCKED** | Blocked behind `cf:build` symlink error on Windows without WSL2/Linux. |
| Live R2 Bucket Upload/Download | **READY FOR CONFIGURATION** | Code complete (`src/lib/storage.ts`); no Cloudflare account/R2 buckets provisioned yet. |
| Live Hyperdrive + Neon PostgreSQL Test | **BLOCKED** | No Neon DB or Hyperdrive config provisioned yet; Docker PostgreSQL 18 is currently stopped. |
| Live Brevo API / SMTP Email Delivery | **READY FOR CONFIGURATION** | Dual transport complete; no real email sent (awaiting explicit authorization & moving creds to `.env`). |
| Live Google OAuth Callback Test | **READY FOR CONFIGURATION** | Code complete; awaiting approved redirect URI & client creds in `.env` / Worker Secrets. |

## Recommended CI / Build Path for OpenNext
Add a Linux-based build environment (WSL2 Ubuntu or GitHub Actions `ubuntu-latest`) to execute:
```bash
npm ci
npm run cf:build
npm run cf:preview   # local workerd test
```
Do **not** claim Cloudflare Workers runtime compatibility is fully verified until `cf:build` succeeds on Linux/WSL2 and the resulting Worker is tested with real Hyperdrive + Neon + R2 bindings.
