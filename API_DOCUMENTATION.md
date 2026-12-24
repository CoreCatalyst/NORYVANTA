# API Documentation — NORYVANTA Platform

All state-changing routes verify the `Origin` header (CSRF check), enforce Zod schema validation, and log critical mutations to `AuditLog`. Authentication uses the revocable `HttpOnly` cookie `noryvanta_session`.

## Public Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/health` | Service health & PostgreSQL connectivity flag |
| `GET` | `/api/tenders` | Filterable list of published government tenders (`q`, `state`, `department`, `category`, `status`, `closingBefore`) |
| `GET` | `/api/procurement` | Published **private NORYVANTA RFPs** (separate from government tenders) |
| `POST` | `/api/procurement/[id]/inquiries` | Vendor response submission for an open NORYVANTA RFP (honeypot + rate limit) |
| `POST` | `/api/inquiries` | Contact, Quote, Web/Mobile, AI/SaaS, Data Analytics & Tender Alert submissions |
| `POST` | `/api/careers/apply` | Job application submission with optional `resumeFileId` |
| `POST` | `/api/newsletter/subscribe` | Double opt-in newsletter signup (privacy consent required) |
| `GET` | `/api/newsletter/verify?token=...` | Email confirmation redirect |
| `GET` | `/api/newsletter/unsubscribe?token=...` | One-click unsubscribe redirect |
| `POST` | `/api/upload` | Validated upload (`resume`, `inquiry` public; `tender`, `company_profile`, `client_doc`, `vault`, `rfp` staff-only). Magic-byte + MIME/extension allowlist + optional AES-256-GCM encryption (`vault`) + ClamAV hook |
| `GET` | `/api/files/[id]` | Controlled file download (checks ownership & RBAC; decrypts `vault` docs only for authorized roles; logs downloads) |

## Authentication & Client Portal
| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `POST` | `/api/auth/login` | Public | Email/password login (`bcryptjs`, rate-limited) |
| `POST` | `/api/auth/register` | Public | Client self-registration (strictly `CLIENT` role) |
| `POST` | `/api/auth/logout` | Any | Revokes PostgreSQL session and clears cookie |
| `GET` | `/api/auth/me` | Any | Current authenticated user or `null` |
| `GET`/`POST` | `/api/client/tickets` | `CLIENT`+ | View/create client support tickets |

## Admin & Content Management
| Method | Endpoint | Permission | Purpose |
|--------|----------|------------|---------|
| `GET` | `/api/inquiries` | Staff | List all inquiries |
| `PATCH`/`DELETE` | `/api/admin/inquiries/[id]` | Staff / Admin | Pipeline status, notes, delete |
| `POST` | `/api/tenders` | Staff | Create tender (`isVerified` restricted to Admin/Super Admin) |
| `PATCH`/`DELETE` | `/api/admin/tenders/[id]` | Staff / Admin | Edit, publish, verify, add corrigendum update, delete |
| `GET`/`POST`/`PATCH`/`DELETE` | `/api/admin/articles`, `/[id]` | Staff / Admin | Knowledge Centre articles |
| `GET`/`POST`/`PATCH`/`DELETE` | `/api/admin/jobs`, `/[id]` | Staff / Admin | Job vacancies |
| `PATCH` | `/api/admin/applications/[id]` | Staff | Update applicant stage & notes |
| `PATCH` | `/api/admin/services/[id]` | Staff | Update service visibility/details |
| `PATCH` | `/api/admin/policies/[id]` | Admin | Update legal policy templates |
| `GET`/`PATCH` | `/api/admin/settings` | Admin | Corporate details, CIN/GSTIN, SEO, GA, Maps URL |
| `POST` | `/api/admin/company-profile` | Admin | Publish active Company Profile PDF |

## Government Tender Participation System (`/api/tender-ops/*`)
| Method | Endpoint | Permission | Purpose |
|--------|----------|------------|---------|
| `GET`/`PATCH` | `/api/tender-ops/profile` | `check_eligibility` / `manage_tenders` | Read/update `CompanyEligibilityProfile` |
| `POST` | `/api/tender-ops/eligibility` | `check_eligibility` | Deterministic eligibility evaluation (`ELIGIBLE`, `POTENTIALLY_ELIGIBLE`, `NOT_ELIGIBLE`, `INFORMATION_REQUIRED`) with per-criterion reasons |
| `POST` | `/api/tender-ops/evaluations` | `evaluate_bid` | Record 8-factor Bid/No-Bid score & recommendation |
| `PATCH` | `/api/tender-ops/evaluations` | `approve_bid` (Director/Super Admin) | Management approval/rejection gate |
| `POST`/`PATCH` | `/api/tender-ops/checklists` | `manage_tenders` | Initialize standard 6-section bid checklists & toggle items |
| `GET`/`POST`/`DELETE` | `/api/tender-ops/vault`, `/[id]` | `view_tender_ops` / `manage_vault` | Confidential Document Vault (16 categories, expiry tracking, role allowlist) |
| `POST`/`PATCH` | `/api/tender-ops/notifications` | `manage_notifications` / `view_tender_ops` | Deadline/pre-bid/EMD reminders & read tracking |
| `PATCH` | `/api/tender-ops/pipeline/[id]` | `manage_tenders` (+ `view_financial_bid` for bid/awarded/EMD amounts) | Update 13-stage lifecycle, submission tracking & financials |
| `POST` | `/api/procurement` | `manage_rfp` | Publish private NORYVANTA RFP notices |
