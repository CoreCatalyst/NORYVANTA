# Cloudflare Architecture — NORYVANTA Platform

## Target Production Architecture

```mermaid
flowchart LR
  User["Visitors / Admins / Clients"] --> CF["Cloudflare DNS, CDN, SSL/TLS (Full Strict), WAF"]
  CF -->|"noryvantaglobal.com"| Worker["Cloudflare Worker (OpenNext Next.js 16)"]
  CF -->|"assets.noryvantaglobal.com"| R2Pub["R2 Public Bucket (noryvanta-public)"]
  Worker -->|"R2_PUBLIC_BUCKET"| R2Pub
  Worker -->|"R2_PRIVATE_BUCKET (Auth + AES-256-GCM)"| R2Priv["R2 Private Bucket (noryvanta-private)"]
  Worker -->|"HYPERDRIVE binding + @prisma/adapter-pg"| HD["Cloudflare Hyperdrive"]
  HD -->|"TLS pooled TCP"| Neon["Neon Managed PostgreSQL"]
  Worker -->|"HTTPS 443 (BREVO_API_KEY)"| Brevo["Brevo Transactional Email API"]
  Worker -->|"PKCE S256 HTTPS 443"| Google["Google OAuth 2.0"]
```

## Hosting Decision: `@opennextjs/cloudflare` vs `vinext`

| Criterion | `@opennextjs/cloudflare` (Selected) | `vinext` (Not Selected) |
| :--- | :--- | :--- |
| Build Pipeline | Transforms standard `next build` output (Next.js 16 Adapter API) | Clean-room Vite/Nitro reimplementation bypassing `next build` |
| Compatibility Risk | **Low** — preserves Next.js 16.5.3 App Router, 25 pages, 48 API routes, metadata/JSON-LD, RBAC, and Prisma 6 | **Higher** — experimental reimplementation; edge-case divergence risk with auth/Prisma SDKs |
| Framework Lock-In | Zero — repo remains pure Next.js runnable on Node.js/Docker too | Higher coupling to Vite/Nitro plugin mapping |
| Local Verification | `npm run cf:preview` runs in local `workerd` runtime | Vite dev loop |

**Decision:** `@opennextjs/cloudflare` is the initial deployment candidate. `vinext` will not be adopted without a dedicated compatibility comparison and explicit company-owner approval.

## Dual Runtime Compatibility
- **Cloudflare Workers:** OpenNext worker + `nodejs_compat`, Hyperdrive + `@prisma/adapter-pg@6.19.3`, native R2 bindings (`R2_PUBLIC_BUCKET`, `R2_PRIVATE_BUCKET`), Brevo HTTPS API (`BREVO_API_KEY`), pre-optimized assets (`images.unoptimized: true`).
- **Local Node.js / Docker:** Standard `next dev` / `next start`, Docker PostgreSQL 18 (`127.0.0.1:5433`), local filesystem storage fallback (`storage/uploads`), `nodemailer` SMTP transport.
