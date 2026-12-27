# Brevo SMTP & Google OAuth Setup Guide — NORYVANTA

This guide documents the exact external configuration required for `support@noryvantaglobal.com` transactional OTP delivery via **Brevo SMTP** and admin **Google OAuth 2.0 (PKCE S256)**.

---

## 1. Current Public DNS Findings (`noryvantaglobal.com`)

Checked against public DNS (`ns13.domaincontrol.com`, GoDaddy DNS) on 2026-12-27:

| Record | Current Status | Action Required |
| :--- | :--- | :--- |
| `DMARC` (`_dmarc.noryvantaglobal.com`) | **Present:** `v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;` | Keep active; because `p=quarantine` is enforced, unauthenticated sends without SPF/DKIM alignment will be quarantined or flagged as spam. |
| `SPF` (`noryvantaglobal.com` TXT) | **Missing / empty** | Add `v=spf1 include:spf.brevo.com ~all` (or merge `include:spf.brevo.com` into your existing email provider's SPF record if you add mailbox hosting later — never publish two `v=spf1` records). |
| `DKIM` (`brevo1._domainkey`, `brevo2._domainkey`, `mail._domainkey`) | **Not found** | Authenticate `noryvantaglobal.com` inside Brevo → **Senders, Domains & Dedicated IPs**, then copy the exact CNAME/TXT DKIM records Brevo generates into GoDaddy DNS. |
| `MX` (`noryvantaglobal.com`) | **Not found** | Configure mailbox MX records if `support@noryvantaglobal.com` needs to receive inbound OTP verification replies or customer support emails. |

---

## 2. Brevo SMTP Configuration (`.env`)

1. In Brevo → **Senders, Domains & Dedicated IPs**:
   - Authenticate `noryvantaglobal.com` (add the Brevo-supplied DKIM, SPF/DMARC records in GoDaddy DNS and wait for verification).
   - Verify the sender address `support@noryvantaglobal.com`.
2. In Brevo → **SMTP & API → SMTP**:
   - Copy your **SMTP Login** and generate a dedicated **SMTP Key** (do NOT use your account password).
3. Populate your gitignored local `.env` (never commit `.env`):
   ```env
   SMTP_HOST="smtp-relay.brevo.com"
   SMTP_PORT="587"
   SMTP_SECURE="false"
   SMTP_USER="<your-brevo-smtp-login>"
   SMTP_PASSWORD="<your-brevo-smtp-key>"
   SMTP_FROM="NORYVANTA <support@noryvantaglobal.com>"
   ```
   - Port `587` enforces STARTTLS with `TLSv1.2+` and `rejectUnauthorized: true`.
   - Port `465` uses implicit TLS (`SMTP_SECURE="true"`).
4. Test real external delivery to an authorized inbox (all 6 OTP flows) using:
   ```bash
   npx tsx scripts/test-brevo-smtp.ts --to=you@authorized-domain.com --confirm-send
   ```
   The script verifies SMTP connectivity and delivers clearly labeled `[TEST]` OTP template previews without logging credentials or OTP values.

---

## 3. Google Cloud OAuth 2.0 Setup (PKCE S256)

1. Open Google Cloud Console → **APIs & Services → OAuth consent screen**:
   - Choose **External** (or **Internal** if using Google Workspace).
   - App name: `NORYVANTA Admin`
   - Support email: `support@noryvantaglobal.com`
   - Authorized domain: `noryvantaglobal.com`
   - Scopes (minimal, strictly requested): `openid`, `email`, `profile`.
   - While in **Testing** mode, add authorized admin Google accounts under **Test users**; verify domain ownership and submit for publishing before opening production access.
2. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID → Web application**.
3. Register these exact **Authorized redirect URIs**:
   - Local: `http://localhost:3000/api/auth/oauth/google/callback`
   - Production: `https://noryvantaglobal.com/api/auth/oauth/google/callback`
4. Populate your gitignored local `.env`:
   ```env
   GOOGLE_CLIENT_ID="<client-id>.apps.googleusercontent.com"
   GOOGLE_CLIENT_SECRET="<client-secret>"
   GOOGLE_REDIRECT_URI="http://localhost:3000/api/auth/oauth/google/callback"
   ```
   *(In production, set `NEXT_PUBLIC_SITE_URL="https://noryvantaglobal.com"` and `GOOGLE_REDIRECT_URI="https://noryvantaglobal.com/api/auth/oauth/google/callback"`.)*
5. Sign in using your local admin account first, open `/admin` → **Users & Security**, and click **Link Google Account**. Automatic linking by matching email is intentionally disabled to prevent account takeover.

---

## 4. Security Guarantees

- OTPs are CSPRNG 6-digit codes stored strictly as scoped HMAC-SHA256 hashes (5-minute expiry, single-use, 60s resend cooldown, 5 attempts → 15-min lockout).
- Quota limits (`SMTP_QUOTA_EXCEEDED` → HTTP `429`), auth errors, sender rejections, and provider outages (`503`) never bypass OTP verification and never log passwords, OTPs, or email bodies.
- Google OAuth uses PKCE `S256`, single-use DB-backed `state`, server-side ID token verification (`aud`, `iss`, `exp`, `email_verified`), zero stored OAuth tokens, and open-redirect protection.
