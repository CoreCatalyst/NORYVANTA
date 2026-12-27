# DNS and Domain Configuration — NORYVANTA

> **Do not modify live DNS records until preview deployment passes and explicit company-owner approval is given.**

## Current State (Verified Read-Only via `8.8.8.8` on 2026-12-27)
- **Authoritative DNS:** GoDaddy (`ns13.domaincontrol.com`).
- **DMARC (`_dmarc.noryvantaglobal.com`):** `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;` (preserve!).
- **SPF (`noryvantaglobal.com` TXT):** Currently absent.
- **MX (`noryvantaglobal.com`):** Currently absent.
- **DKIM (`google._domainkey`, `brevo1._domainkey`, `brevo2._domainkey`, `mail._domainkey`):** Currently absent.

## Target Domain Routing (Once Approved)
| Hostname | Target | Proxy / TLS | Purpose |
| :--- | :--- | :--- | :--- |
| `noryvantaglobal.com` | Cloudflare Workers Custom Domain | Proxied / Full (strict) | Canonical corporate website & API |
| `www.noryvantaglobal.com` | Redirect Rule → `https://noryvantaglobal.com/$1` (`301`) | Proxied / Full (strict) | Canonical apex redirect |
| `assets.noryvantaglobal.com` | R2 Custom Domain (`noryvanta-public` **only**) | Proxied / Full (strict) | Public images & approved public PDFs |

## Email Records Preservation Checklist
- **Preserve DMARC** exactly (`_dmarc.noryvantaglobal.com`).
- **Single SPF record only** on `@`:
  - **Google Workspace + Brevo:** `v=spf1 include:_spf.google.com include:spf.brevo.com ~all`
  - **Brevo only:** `v=spf1 include:spf.brevo.com ~all`
  - Never publish two separate `v=spf1` records.
- **DKIM:** Copy exact records issued by Google Admin Console (`google._domainkey`) and Brevo domain authentication panel — never invent values.
- **MX:** Verify actual mailbox provider before creating or modifying MX records.
- **Always set DNS-only (gray cloud)** on mail hostnames (`mail`, `smtp`, DKIM CNAME targets) so Cloudflare does not proxy email traffic.

## Staged Cutover Steps
1. Add `noryvantaglobal.com` to Cloudflare (do not change registrar nameservers yet).
2. Import and verify **every** existing DNS record (especially `_dmarc`, any MX/TXT/DKIM records).
3. Configure SSL/TLS mode **Full (strict)**, **Always Use HTTPS**, and minimum TLS `1.2`.
4. Update GoDaddy nameservers to the two Cloudflare-assigned nameservers only after owner approval.
5. Verify DNS propagation (`nslookup` / `dig`), HTTPS certificate issuance, canonical redirect, and email delivery.
6. Attach Workers custom domain and R2 public custom domain (`assets.noryvantaglobal.com`).
