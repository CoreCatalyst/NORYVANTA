import crypto from "crypto";
import type { BidDecision, ChecklistSection, EligibilityResult } from "@prisma/client";

/**
 * Deterministic, auditable Tender Participation Engine.
 * IMPORTANT: Never assumes or fabricates company experience, turnover, certifications,
 * or eligibility. Missing or unverified data always yields INFORMATION_REQUIRED or
 * POTENTIALLY_ELIGIBLE with explicit reasons.
 */

export interface CompanyProfileInput {
  isIncorporated: boolean;
  incorporationDate: string | null;
  companyAgeYears: number | null;
  annualTurnoverInr: number | null;
  netWorthInr: number | null;
  yearsExperience: number | null;
  similarWorksCount: number | null;
  hasGst: boolean;
  hasPan: boolean;
  hasUdyam: boolean;
  hasDpiit: boolean;
  certifications: string[];
  operatingStates: string[];
  profileVerified: boolean;
}

export interface TenderCriteriaInput {
  requiredTurnoverInr: number | null;
  requiredMinYears: number | null;
  requiresGst: boolean;
  requiresPan: boolean;
  requiresUdyam: boolean;
  requiresDpiit: boolean;
  requiredCertifications: string[];
  requiredGeography: string | null;
  emdAmountInr: number | null;
  tenderFee: string | null;
}

export interface EligibilityCriterionResult {
  criterion: string;
  status: "PASS" | "FAIL" | "UNKNOWN";
  reason: string;
}

export interface EligibilityEvaluation {
  result: EligibilityResult;
  reasons: EligibilityCriterionResult[];
  summary: string;
}

export function evaluateTenderEligibility(
  company: CompanyProfileInput,
  tender: TenderCriteriaInput
): EligibilityEvaluation {
  const reasons: EligibilityCriterionResult[] = [];
  let hasFail = false;
  let hasUnknown = false;

  // 1. Incorporation check
  if (!company.profileVerified) {
    reasons.push({
      criterion: "Company Profile Verification",
      status: "UNKNOWN",
      reason: "Company eligibility profile has not been verified against supporting MCA/tax documents yet.",
    });
    hasUnknown = true;
  }

  if (company.isIncorporated) {
    reasons.push({
      criterion: "Incorporation Status",
      status: "PASS",
      reason: "Entity marked as incorporated (verify Certificate of Incorporation & MCA CIN).",
    });
  } else {
    reasons.push({
      criterion: "Incorporation Status",
      status: "UNKNOWN",
      reason: "Incorporation status not yet confirmed with verified MCA Certificate in the Document Vault.",
    });
    hasUnknown = true;
  }

  // 2. Company Age
  if (tender.requiredMinYears !== null && tender.requiredMinYears > 0) {
    if (company.companyAgeYears === null) {
      reasons.push({
        criterion: "Minimum Operating Age",
        status: "UNKNOWN",
        reason: `Tender requires ${tender.requiredMinYears} yr(s); company age is not entered.`,
      });
      hasUnknown = true;
    } else if (company.companyAgeYears >= tender.requiredMinYears) {
      reasons.push({
        criterion: "Minimum Operating Age",
        status: "PASS",
        reason: `Entered age (${company.companyAgeYears} yr) meets requirement (${tender.requiredMinYears} yr).`,
      });
    } else {
      reasons.push({
        criterion: "Minimum Operating Age",
        status: "FAIL",
        reason: `Entered age (${company.companyAgeYears} yr) is below requirement (${tender.requiredMinYears} yr). Check startup exemption rules in tender.`,
      });
      hasFail = true;
    }
  }

  // 3. Annual Turnover
  if (tender.requiredTurnoverInr !== null && tender.requiredTurnoverInr > 0) {
    if (company.annualTurnoverInr === null) {
      reasons.push({
        criterion: "Annual Turnover",
        status: "UNKNOWN",
        reason: `Tender requires ₹${tender.requiredTurnoverInr.toLocaleString("en-IN")}; audited turnover is not entered.`,
      });
      hasUnknown = true;
    } else if (company.annualTurnoverInr >= tender.requiredTurnoverInr) {
      reasons.push({
        criterion: "Annual Turnover",
        status: "PASS",
        reason: "Entered turnover meets requirement (verify against audited financial statements).",
      });
    } else {
      reasons.push({
        criterion: "Annual Turnover",
        status: "FAIL",
        reason: `Entered turnover is below tender requirement of ₹${tender.requiredTurnoverInr.toLocaleString("en-IN")}. Check MSME/DPIIT relaxation.`,
      });
      hasFail = true;
    }
  }

  // 4. GST & PAN
  if (tender.requiresGst) {
    reasons.push({
      criterion: "GST Registration",
      status: company.hasGst ? "PASS" : "FAIL",
      reason: company.hasGst
        ? "GST registration indicated (attach GST certificate for verification)."
        : "Tender requires valid GST registration.",
    });
    if (!company.hasGst) hasFail = true;
  }

  if (tender.requiresPan) {
    reasons.push({
      criterion: "Company PAN",
      status: company.hasPan ? "PASS" : "UNKNOWN",
      reason: company.hasPan
        ? "Company PAN indicated (attach verified PAN copy)."
        : "Company PAN verification pending in eligibility profile.",
    });
    if (!company.hasPan) hasUnknown = true;
  }

  // 5. Udyam / DPIIT
  if (tender.requiresUdyam) {
    reasons.push({
      criterion: "Udyam / MSME Registration",
      status: company.hasUdyam ? "PASS" : "FAIL",
      reason: company.hasUdyam
        ? "Udyam registration marked available."
        : "Tender specifies Udyam/MSME requirement (or exemption depends on it).",
    });
    if (!company.hasUdyam) hasFail = true;
  }

  if (tender.requiresDpiit) {
    reasons.push({
      criterion: "DPIIT Startup Recognition",
      status: company.hasDpiit ? "PASS" : "FAIL",
      reason: company.hasDpiit
        ? "DPIIT recognition marked available."
        : "Tender requires DPIIT Startup recognition.",
    });
    if (!company.hasDpiit) hasFail = true;
  }

  // 6. Certifications
  if (tender.requiredCertifications.length > 0) {
    const owned = new Set(company.certifications.map((c) => c.toLowerCase().trim()));
    const missing = tender.requiredCertifications.filter((c) => !owned.has(c.toLowerCase().trim()));
    if (missing.length === 0) {
      reasons.push({
        criterion: "Technical Certifications",
        status: "PASS",
        reason: "All listed certifications marked present (attach valid unexpired certificates).",
      });
    } else {
      reasons.push({
        criterion: "Technical Certifications",
        status: "FAIL",
        reason: `Missing listed certification(s): ${missing.join(", ")}.`,
      });
      hasFail = true;
    }
  }

  // 7. Geography
  if (tender.requiredGeography && tender.requiredGeography.trim() !== "") {
    const target = tender.requiredGeography.trim().toLowerCase();
    const match =
      target.includes("pan india") ||
      target.includes("india") ||
      company.operatingStates.some((s) => target.includes(s.toLowerCase()));
    reasons.push({
      criterion: "Geographical Eligibility",
      status: match ? "PASS" : "UNKNOWN",
      reason: match
        ? `Operating region aligns with "${tender.requiredGeography}".`
        : `Verify local office/presence criteria for "${tender.requiredGeography}".`,
    });
    if (!match) hasUnknown = true;
  }

  // 8. Financial obligations disclosure
  if (tender.emdAmountInr !== null || tender.tenderFee) {
    reasons.push({
      criterion: "EMD & Tender Fee Check",
      status: "UNKNOWN",
      reason: `Verify EMD (${tender.emdAmountInr ? `₹${tender.emdAmountInr.toLocaleString("en-IN")}` : "per RFP"}) and tender fee (${tender.tenderFee || "per RFP"}) plus exemption applicability with Finance.`,
    });
    hasUnknown = true;
  }

  // Final status — never automatically declare ELIGIBLE unless verified & zero fails/unknowns
  let result: EligibilityResult;
  let summary: string;

  if (hasFail && !hasUnknown) {
    result = "NOT_ELIGIBLE";
    summary = "One or more mandatory eligibility criteria are not currently met.";
  } else if (hasFail && hasUnknown) {
    result = "POTENTIALLY_ELIGIBLE";
    summary = "Some criteria failed while others need verification (check MSME/DPIIT exemptions or consortium options).";
  } else if (hasUnknown || !company.profileVerified) {
    result = "INFORMATION_REQUIRED";
    summary = "Additional verified company details or supporting documents are required before confirming eligibility.";
  } else {
    result = "ELIGIBLE";
    summary = "All configured checks passed based on entered profile data. Confirm directly against the official RFP before bidding.";
  }

  return { result, reasons, summary };
}

export interface BidScoreInput {
  eligibilityScore: number; // 0..10
  projectFeasibility: number;
  technicalReadiness: number;
  financialFeasibility: number;
  competitionLevel: number; // 10 = favorable/low competition, 0 = hyper-crowded
  submissionTimeScore: number; // 10 = ample time
  resourceAvailability: number;
  businessOpportunity: number;
}

export function evaluateBidDecision(scores: BidScoreInput): {
  weightedScore: number;
  recommendation: BidDecision;
  rationale: string;
} {
  const weights = {
    eligibilityScore: 0.22,
    projectFeasibility: 0.14,
    technicalReadiness: 0.14,
    financialFeasibility: 0.14,
    competitionLevel: 0.06,
    submissionTimeScore: 0.08,
    resourceAvailability: 0.10,
    businessOpportunity: 0.12,
  };

  const clamp = (n: number) => Math.min(10, Math.max(0, Number.isFinite(n) ? n : 0));
  const weighted10 =
    clamp(scores.eligibilityScore) * weights.eligibilityScore +
    clamp(scores.projectFeasibility) * weights.projectFeasibility +
    clamp(scores.technicalReadiness) * weights.technicalReadiness +
    clamp(scores.financialFeasibility) * weights.financialFeasibility +
    clamp(scores.competitionLevel) * weights.competitionLevel +
    clamp(scores.submissionTimeScore) * weights.submissionTimeScore +
    clamp(scores.resourceAvailability) * weights.resourceAvailability +
    clamp(scores.businessOpportunity) * weights.businessOpportunity;

  const weightedScore = Math.round(weighted10 * 10);

  if (clamp(scores.eligibilityScore) < 4) {
    return {
      weightedScore,
      recommendation: "DO_NOT_BID",
      rationale: "Eligibility score is critically low (<4/10). Do not bid unless a verified exemption or joint-venture partner applies.",
    };
  }
  if (weightedScore >= 70) {
    return {
      weightedScore,
      recommendation: "PROCEED",
      rationale: `Composite score ${weightedScore}/100 meets internal threshold (>=70). Subject to management approval before bid preparation.`,
    };
  }
  if (weightedScore >= 50) {
    return {
      weightedScore,
      recommendation: "REVIEW_REQUIRED",
      rationale: `Composite score ${weightedScore}/100 falls in the review band (50–69). Director/Management review required.`,
    };
  }
  return {
    weightedScore,
    recommendation: "DO_NOT_BID",
    rationale: `Composite score ${weightedScore}/100 is below minimum internal threshold (<50).`,
  };
}

export const DEFAULT_BID_CHECKLIST_TEMPLATES: {
  section: ChecklistSection;
  label: string;
  templateType: string;
}[] = [
  { section: "TECHNICAL_BID", label: "Technical Proposal & Solution Architecture", templateType: "Technical Proposal" },
  { section: "TECHNICAL_BID", label: "Project Approach & Implementation Methodology", templateType: "Project Approach" },
  { section: "TECHNICAL_BID", label: "Clause-by-Clause Technical Compliance Matrix", templateType: "Compliance Matrix" },
  { section: "FINANCIAL_BID", label: "BOQ / Financial Quotation Format (Restricted Access)", templateType: "Financial Quotation" },
  { section: "FINANCIAL_BID", label: "EMD / Bid Security Payment Proof or Valid Exemption", templateType: "EMD Record" },
  { section: "SUPPORTING_DOCS", label: "Company Profile Brochure & Cover Letter", templateType: "Cover Letter" },
  { section: "SUPPORTING_DOCS", label: "Verified Work Orders / Experience Certificates (if available)", templateType: "Experience Proof" },
  { section: "ELIGIBILITY_DOCS", label: "Certificate of Incorporation & PAN / GST Certificates", templateType: "Registration Docs" },
  { section: "ELIGIBILITY_DOCS", label: "Audited Financial Statements / ITR / Turnover Proof", templateType: "Financial Docs" },
  { section: "DECLARATIONS", label: "Non-Blacklisting & Conflict-of-Interest Undertakings", templateType: "Declaration" },
  { section: "DECLARATIONS", label: "Power of Attorney / Authorization Letter & DSC Verification", templateType: "Authorization" },
  { section: "MANAGEMENT_APPROVAL", label: "Final Authorized Representative Sign-Off Before Portal Upload", templateType: "Approval Gate" },
];

export const OFFICIAL_TENDER_CATEGORIES = [
  "IT Services",
  "Software Development",
  "Website Development",
  "Mobile Application Development",
  "AI and Automation",
  "Data Analytics",
  "SaaS Solutions",
  "Cloud Services",
  "IT Infrastructure",
  "Technology Consulting",
  "Digital Transformation",
  "Hardware and Software Supply",
] as const;

export const TENDER_PIPELINE_STAGES = [
  "NEW_OPPORTUNITY",
  "UNDER_REVIEW",
  "ELIGIBILITY_CHECKING",
  "BID_APPROVED",
  "DOCUMENTS_PREPARATION",
  "TECHNICAL_BID_READY",
  "FINANCIAL_BID_READY",
  "SUBMITTED",
  "TECHNICAL_EVALUATION",
  "FINANCIAL_EVALUATION",
  "WON",
  "LOST",
  "CANCELLED",
] as const;

export const VAULT_DOC_CATEGORIES = [
  "CERTIFICATE_OF_INCORPORATION",
  "COMPANY_PAN",
  "GST_CERTIFICATE",
  "COMPANY_PROFILE",
  "UDYAM_REGISTRATION",
  "DPIIT_CERTIFICATE",
  "BANK_DETAILS",
  "CANCELLED_CHEQUE",
  "AUDITED_FINANCIALS",
  "ITR_DOCUMENTS",
  "WORK_EXPERIENCE",
  "TECHNICAL_CERTIFICATIONS",
  "DIRECTOR_DETAILS",
  "AUTHORIZATION_LETTERS",
  "DSC_SUPPORTING",
  "TENDER_SPECIFIC",
] as const;

export class VaultEncryptionKeyError extends Error {
  readonly code = "VAULT_ENCRYPTION_KEY_INVALID";

  constructor(message: string) {
    super(message);
    this.name = "VaultEncryptionKeyError";
  }
}

/**
 * Strictly validates VAULT_ENCRYPTION_KEY as 64 hexadecimal characters (32 raw bytes for AES-256-GCM).
 * Never includes key material in thrown error messages.
 */
export function parseVaultEncryptionKey(raw = process.env.VAULT_ENCRYPTION_KEY): Buffer {
  if (typeof raw !== "string" || raw.length === 0) {
    throw new VaultEncryptionKeyError("VAULT_ENCRYPTION_KEY is missing.");
  }
  if (!/^[0-9a-fA-F]{64}$/.test(raw)) {
    throw new VaultEncryptionKeyError(
      "VAULT_ENCRYPTION_KEY must be exactly 64 hexadecimal characters (256-bit key)."
    );
  }
  const key = Buffer.from(raw, "hex");
  if (key.byteLength !== 32) {
    throw new VaultEncryptionKeyError("VAULT_ENCRYPTION_KEY decoded length must be 32 bytes.");
  }
  return key;
}

/**
 * Fail-closed AES-256-GCM encryption for confidential Vault documents.
 * Refuses to store plaintext if VAULT_ENCRYPTION_KEY is missing or malformed.
 */
export function encryptVaultBuffer(plain: Buffer): { buffer: Buffer; encrypted: true } {
  const key = parseVaultEncryptionKey(process.env.VAULT_ENCRYPTION_KEY);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Binary layout: [NV1 magic (3)] [iv (12)] [tag (16)] [ciphertext]
  return {
    buffer: Buffer.concat([Buffer.from("NV1"), iv, tag, enc]),
    encrypted: true,
  };
}

/**
 * Decrypts NV1 AES-256-GCM payloads. Preserves backward compatibility with legacy non-NV1 records.
 */
export function decryptVaultBuffer(payload: Buffer): Buffer {
  if (payload.subarray(0, 3).toString("ascii") !== "NV1") {
    return payload;
  }
  if (payload.byteLength < 31) {
    throw new Error("Encrypted vault payload is truncated or malformed.");
  }
  const key = parseVaultEncryptionKey(process.env.VAULT_ENCRYPTION_KEY);
  const iv = payload.subarray(3, 15);
  const tag = payload.subarray(15, 31);
  const data = payload.subarray(31);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}

// Pluggable malware scan hook — returns "unconfigured" honestly when no scanner is wired.
// Cloudflare Workers cannot open raw TCP sockets to clamd; use an HTTPS scanner API + quarantine queue.
export async function scanBufferForMalware(_buffer: Buffer): Promise<{
  status: "clean" | "infected" | "unconfigured";
  scanner: string;
}> {
  if (!process.env.CLAMAV_HOST) {
    return { status: "unconfigured", scanner: "none" };
  }
  // Stub only: raw TCP clamd INSTREAM is not active or supported on Cloudflare Workers.
  return { status: "unconfigured", scanner: "clamav_stub" };
}
