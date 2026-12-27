# Cloudflare R2 Storage Setup — NORYVANTA

## Bucket Separation Policy

| Bucket Name | Binding | Visibility | Contents Allowed |
| :--- | :--- | :--- | :--- |
| `noryvanta-public` | `R2_PUBLIC_BUCKET` | Public via `assets.noryvantaglobal.com` | Website images, public marketing PDFs, approved redacted Company Profile/COI/GST public copies, public tender/RFP notices |
| `noryvanta-private` | `R2_PRIVATE_BUCKET` | **Private ONLY (never public)** | Resumes, inquiry attachments, client project documents, unredacted statutory originals, AES-256-GCM encrypted Document Vault files |

`src/lib/storage.ts` enforces `resolveVisibilityForCategory()` so `vault`, `resume`, `inquiry`, and `client_doc` categories can **never** be routed to the public bucket.

## Security Rules
1. Never enable `r2.dev` public access or custom domains on `noryvanta-private`.
2. Never place R2 access keys or secret keys in client-side code (`NEXT_PUBLIC_*`).
3. Prefer native Workers `R2Bucket` bindings inside Cloudflare Workers (no static S3 API keys required at runtime).
4. Use unique prefixed keys (`<category>/<uuid>.<ext>`), strict MIME allowlist, extension match, and file magic-bytes verification before upload.
5. **AES-256-GCM Document Vault:**
   - Binary layout: `[NV1 magic (3)] [IV (12)] [AuthTag (16)] [ciphertext]`.
   - `VAULT_ENCRYPTION_KEY` (64 hex chars / 256-bit) lives strictly in Worker Secrets / secret manager — **never in R2**.
   - **Key rotation plan:** Introduce key-ID header prefix (e.g., `NV2:<keyId>`) before rotating keys so old objects decrypt cleanly while new uploads encrypt with the latest key, then re-encrypt in batches. Back up keys independently offline; losing the key makes encrypted Vault objects unrecoverable.
6. **Malware scanning:** `scanBufferForMalware()` currently reports `"unconfigured"` honestly until connected to an HTTPS scanning microservice or R2 event → Queue → ClamAV worker.

## Bucket CORS (Public Bucket Only)
```json
[
  {
    "AllowedOrigins": ["https://noryvantaglobal.com", "https://www.noryvantaglobal.com"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }
]
```
Private bucket requires **no** browser CORS policy when streamed through the authenticated `/api/files/[id]` Worker route.

## Retention & Deletion Lifecycle
- **Public assets:** Retain active; delete orphaned versions manually after replacement.
- **Resumes & inquiry attachments:** Retain per Privacy Policy / Data Protection Policy; configure lifecycle review before automated deletion.
- **Vault documents:** Retain until explicitly archived/deleted by `SUPER_ADMIN`/`ADMIN`/`DOCUMENT_MANAGER`; all uploads/downloads log `FILE_UPLOADED` / `VAULT_DOCUMENT_DOWNLOADED` in `AuditLog`.
