import crypto from "node:crypto";
import { safeJsonLd } from "../src/lib/api-error";
import {
  checkRateLimit,
  sanitizeOriginalFilename,
  validateFileMagicBytes,
  verifyCsrfOrigin,
} from "../src/lib/security";
import {
  decryptVaultBuffer,
  encryptVaultBuffer,
  evaluateBidDecision,
  evaluateTenderEligibility,
} from "../src/lib/tender-engine";
import { hasPermission } from "../src/lib/permissions";
import {
  buildWhatsAppUrl,
  getActiveSocialProfiles,
  isValidHttpsUrl,
} from "../src/lib/social-config";
import { DEFAULT_SITE_SETTINGS } from "../src/lib/default-data";
import { contactInquirySchema, siteSettingsSchema } from "../src/lib/validations";

const assert = (cond: boolean, msg: string) => {
  if (!cond) throw new Error("FAIL: " + msg);
};

// 1. JSON-LD XSS escaping
const xss = safeJsonLd({ title: "</script><script>alert(1)</script>&test" });
assert(!xss.includes("</script>") && xss.includes("\\u003c/script\\u003e"), "safeJsonLd must escape tags");

// 2. CSRF checks (Origin, Referer, Sec-Fetch-Site)
assert(
  !verifyCsrfOrigin(new Request("https://noryvantaglobal.com/api/inquiries", { method: "POST", headers: { host: "noryvantaglobal.com", origin: "https://evil.example" } })),
  "CSRF must reject cross-origin Origin"
);
assert(
  !verifyCsrfOrigin(new Request("https://noryvantaglobal.com/api/inquiries", { method: "POST", headers: { host: "noryvantaglobal.com", referer: "https://evil.example/phish" } })),
  "CSRF must reject cross-origin Referer"
);
assert(
  !verifyCsrfOrigin(new Request("https://noryvantaglobal.com/api/inquiries", { method: "POST", headers: { host: "noryvantaglobal.com", "sec-fetch-site": "cross-site" } })),
  "CSRF must reject cross-site Sec-Fetch-Site"
);
assert(
  verifyCsrfOrigin(new Request("https://noryvantaglobal.com/api/inquiries", { method: "POST", headers: { host: "noryvantaglobal.com", origin: "https://noryvantaglobal.com" } })),
  "CSRF must allow same-host Origin"
);

// 3. Rate limiter
const rk = "unit-test-" + crypto.randomUUID();
assert(checkRateLimit(rk, 2, 10000).allowed, "1st call allowed");
assert(checkRateLimit(rk, 2, 10000).allowed, "2nd call allowed");
const blocked = checkRateLimit(rk, 2, 10000);
assert(!blocked.allowed && blocked.retryAfterSeconds >= 1, "3rd call blocked");

// 4. File magic bytes & path traversal sanitization
assert(!validateFileMagicBytes(Buffer.from("<script>alert(1)</script>"), "application/pdf"), "Reject forged PDF");
assert(validateFileMagicBytes(Buffer.from("%PDF-1.7 sample bytes"), "application/pdf"), "Accept real PDF header");
assert(!sanitizeOriginalFilename("../../etc/passwd.pdf").includes(".."), "Strip path traversal");

// 5. Vault AES-256-GCM encryption + tamper detection
process.env.VAULT_ENCRYPTION_KEY = crypto.randomBytes(32).toString("hex");
const enc = encryptVaultBuffer(Buffer.from("SECRET_FINANCIAL_BOQ"));
assert(enc.encrypted, "Vault buffer must encrypt");
assert(decryptVaultBuffer(enc.buffer).toString() === "SECRET_FINANCIAL_BOQ", "Vault decrypt round-trip");
const tampered = Buffer.from(enc.buffer);
tampered[tampered.length - 1] ^= 0xff;
let tamperRejected = false;
try { decryptVaultBuffer(tampered); } catch { tamperRejected = true; }
assert(tamperRejected, "AES-GCM must reject tampered ciphertext");
delete process.env.VAULT_ENCRYPTION_KEY;

// 6. Tender Eligibility & Bid/No-Bid safeguards
const e1 = evaluateTenderEligibility(
  { isIncorporated: true, incorporationDate: null, companyAgeYears: 1, annualTurnoverInr: 1000000, netWorthInr: null, yearsExperience: 1, similarWorksCount: 0, hasGst: true, hasPan: true, hasUdyam: false, hasDpiit: false, certifications: [], operatingStates: ["Maharashtra"], profileVerified: false },
  { requiredTurnoverInr: 500000, requiredMinYears: 1, requiresGst: true, requiresPan: true, requiresUdyam: false, requiresDpiit: false, requiredCertifications: [], requiredGeography: "Maharashtra", emdAmountInr: null, tenderFee: null }
);
assert(e1.result === "INFORMATION_REQUIRED", "Unverified profile cannot return ELIGIBLE");
const b1 = evaluateBidDecision({ eligibilityScore: 2, projectFeasibility: 10, technicalReadiness: 10, financialFeasibility: 10, competitionLevel: 10, submissionTimeScore: 10, resourceAvailability: 10, businessOpportunity: 10 });
assert(b1.recommendation === "DO_NOT_BID", "Low eligibility must return DO_NOT_BID");

// 7. RBAC matrix
assert(!hasPermission("VIEWER", "manage_tenders"), "VIEWER cannot manage tenders");
assert(!hasPermission("EDITOR", "manage_site_settings"), "EDITOR cannot edit site settings");
assert(!hasPermission("TENDER_EXECUTIVE", "view_financial_bid"), "TENDER_EXECUTIVE cannot view financials");
assert(!hasPermission("TENDER_EXECUTIVE", "approve_bid"), "TENDER_EXECUTIVE cannot approve bids");
assert(!hasPermission("CLIENT", "download_vault_doc"), "CLIENT cannot download vault docs");
assert(hasPermission("DIRECTOR", "approve_bid"), "DIRECTOR can approve bids");

// 8. Social & Forms validation
assert(getActiveSocialProfiles(DEFAULT_SITE_SETTINGS).length === 0, "All unconfigured social profiles including GitHub must be hidden by default");
assert(!isValidHttpsUrl("http://linkedin.com/company/test"), "HTTP URL rejected");
assert(Boolean(buildWhatsAppUrl("+91 7507897697", "Hello")), "WhatsApp link valid");
assert(!siteSettingsSchema.safeParse({ ...DEFAULT_SITE_SETTINGS, linkedinUrl: "javascript:alert(1)" }).success, "Zod rejects JS URI");
assert(!contactInquirySchema.safeParse({ fullName: "A", email: "bad", subject: "x", message: "short", website: "spam" }).success, "Zod rejects invalid/honeypot inquiry");

console.log("PROD_READINESS_SUITE_PASSED (24/24 assertions)");
