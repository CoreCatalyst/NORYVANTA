# Cloudflare Monthly Cost Estimate — NORYVANTA

Estimates use verified December 2026 provider pricing and the December 2026 average exchange rate of **~₹92.69 / USD** (actual billing varies with FX, taxes/GST, and usage). Verify provider pricing pages before purchasing any plan.

| Cost Component | Early-Stage (Low Traffic) | Moderate Usage (Active B2B) | Growing Commercial |
| :--- | :--- | :--- | :--- |
| **Cloudflare Workers Paid** *(10M req / 30M CPU-ms incl.; `$0.30/M` req overage)* | `$5.00` (₹463) | `$5.00` (₹463) | `$8.00 – $15.00` (₹742 – ₹1,390) |
| **Cloudflare R2 Storage** *(`$0.015/GB-mo` Standard; `$0` egress; free 1M Class A / 10M Class B)* | `$0.08` (₹7) *(~5 GB)* | `$0.38` (₹35) *(~25 GB)* | `$1.50 – $5.00` (₹139 – ₹463) *(100–300 GB)* |
| **R2 Operations & Egress** | `$0.00` *(free tier)* | `$0.00` *(within free tier)* | `$0.00 – $2.00` (₹0 – ₹185) |
| **Cloudflare Hyperdrive** *(included free in Workers Paid)* | `$0.00` | `$0.00` | `$0.00` |
| **Cloudflare Queues / Cron** *(1M ops/mo incl.; `$0.40/M` overage)* | `$0.00` | `$0.00` | `$0.40 – $2.00` (₹37 – ₹185) |
| **Neon Managed PostgreSQL** *(Launch `$0.106/CU-hr`, `$0.35/GB-mo`; Free = 1 GB / 100 CU-hr sleeps idle)* | `$0.00 – $15.00` (₹0 – ₹1,390) | `$15.00 – $25.00` (₹1,390 – ₹2,317) | `$40.00 – $80.00+` (₹3,708 – ₹7,415+) |
| **Backups / Extra PITR History** *(Neon extra history ~`$0.20/GB-mo`)* | `$0.00 – $1.00` (₹0 – ₹93) | `$1.00 – $3.00` (₹93 – ₹278) | `$5.00 – $12.00` (₹463 – ₹1,112) |
| **Monitoring & Logs** *(Cloudflare Workers Observability included baseline)* | `$0.00` | `$0.00` | `$0.00 – $5.00` (₹0 – ₹463) |
| **Total Estimated Infrastructure (Monthly)** | **`$5.08 – $21.08`** (**₹471 – ₹1,954**) | **`$21.38 – $33.38`** (**₹1,982 – ₹3,094**) | **`$54.90 – $121.00+`** (**₹5,089 – ₹11,215+**) |

### Separate Third-Party / Annual Items (Not Included Above)
- **Domain renewal (`noryvantaglobal.com`):** Billed annually by GoDaddy / Cloudflare Registrar.
- **Brevo Email Plan:** Free tier provides limited daily transactional sends; paid plan depends on volume.
- **Google Workspace (if used for mailboxes):** Billed per user/month directly by Google.
- **External Malware Scanning (optional future):** Paid API or dedicated small VPS running ClamAV (`~$5–$10/mo`).
- **Supabase Pro alternative (if preferred over Neon):** Fixed `$25/mo` base (₹2,317) incl. `$10` compute credit + 7-day daily backups.
