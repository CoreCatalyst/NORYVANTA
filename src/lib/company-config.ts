/**
 * Centralized official brand & corporate configuration.
 * Naming rule:
 * - Primary brand name: NORYVANTA
 * - Official MCA registered legal company name: Noryvanta Global Private Limited
 * - Brand descriptor (NOT the legal entity name): Global Technology Solutions
 */

const FULL_ADDRESS =
  "Plot No. 32, New Subhedar Road, Ayodhya Nagar, Nagpur - 440024, Maharashtra, India.";

const DIRECTIONS_ADDRESS =
  "Plot No. 32, New Subhedar Road, Ayodhya Nagar, Nagpur - 440024, Maharashtra, India";

export interface PlannedProductDivision {
  name: string;
  focus: string;
  status: "Planned";
}

export const COMPANY_CONFIG = {
  companyName: "Noryvanta Global Private Limited",
  brandName: "NORYVANTA",
  brandDescriptor: "Global Technology Solutions",
  brandDescriptorUpper: "GLOBAL TECHNOLOGY SOLUTIONS",
  tagline: "Innovating Today. Empowering Tomorrow.",
  displayTitle: "NORYVANTA | Global Technology Solutions",
  description:
    "NORYVANTA by Noryvanta Global Private Limited provides innovative AI, software development, SaaS, web and mobile application development, and data analytics solutions.",
  copyrightNotice: "© 2026 Noryvanta Global Private Limited. All Rights Reserved.",
  website: "https://noryvantaglobal.com",
  email: "support@noryvantaglobal.com",
  emailHref: "mailto:support@noryvantaglobal.com",
  phone: "+91 7507897697",
  phoneHref: "tel:+917507897697",
  // Exactly as printed on the uploaded Certificate of Incorporation.
  // Contains state code "ME" while the GST certificate lists Maharashtra (code 27).
  // Keep cinVerified = false until independently confirmed against MCA Company Master Data.
  cin: "U63122ME2026PTC477432",
  cinVerified: false,
  cinStateCodeDiscrepancy: true,
  incorporationDate: "3 November 2026",
  gstin: "27AAMCN2607B1ZQ",
  gstRegistrationDate: "18 November 2026",
  gstVerified: false,
  registrationDocs: {
    mca: {
      authority: "Ministry of Corporate Affairs",
      title: "Certificate of Incorporation",
      publicUrl: "/documents/registrations/noryvanta-certificate-of-incorporation-public.pdf",
      downloadName: "NORYVANTA-Certificate-of-Incorporation-Public.pdf",
      verifyUrl: "https://www.mca.gov.in/",
      verifyLabel: "Verify on MCA Portal",
      privacyNote:
        "Privacy-reviewed public copy (1 page). PAN, TAN, and personal name details are redacted; the unredacted original is stored securely for administrative use only.",
    },
    gst: {
      authority: "Government of India",
      title: "GST Registration Certificate",
      publicUrl: "/documents/registrations/noryvanta-gst-registration-certificate-public.pdf",
      downloadName: "NORYVANTA-GST-Registration-Certificate-Public.pdf",
      verifyUrl: "https://services.gst.gov.in/services/quicklinks/searchtxp",
      verifyLabel: "Verify on GST Portal",
      privacyNote:
        "Privacy-reviewed public copy (Form GST REG-06 & Annexure A only; 2 pages). Annexure B containing director photographs and names is omitted for privacy; the unredacted original is stored securely.",
    },
  },
  address: FULL_ADDRESS,
  addressParts: {
    streetAddress: "Plot No. 32, New Subhedar Road, Ayodhya Nagar",
    addressLocality: "Nagpur",
    addressRegion: "Maharashtra",
    postalCode: "440024",
    addressCountry: "IN",
    countryName: "India",
  },
  // Built directly from the verified street address (no invented coordinates or pins).
  googleMapsDirectionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    DIRECTIONS_ADDRESS
  )}`,
  seoKeywords:
    "NORYVANTA, Noryvanta Global Private Limited, Global Technology Solutions, software development, AI, SaaS, web application development, mobile application development, data analytics, Nagpur, India",
  // Future product branding architecture (potential divisions only — not yet launched).
  plannedProductDivisions: [
    {
      name: "NORYVANTA AI",
      focus: "Applied artificial intelligence, assistants, and workflow automation.",
      status: "Planned",
    },
    {
      name: "NORYVANTA Cloud",
      focus: "Cloud-native architecture, infrastructure automation, and reliability.",
      status: "Planned",
    },
    {
      name: "NORYVANTA Analytics",
      focus: "Business intelligence, data pipelines, and predictive reporting.",
      status: "Planned",
    },
    {
      name: "NORYVANTA Digital",
      focus: "Digital transformation, modern web experiences, and UI/UX systems.",
      status: "Planned",
    },
    {
      name: "NORYVANTA Software",
      focus: "Custom enterprise software, SaaS engineering, and API ecosystems.",
      status: "Planned",
    },
  ] as readonly PlannedProductDivision[],
} as const;

export function isCinPendingVerification(cin: string | null | undefined): boolean {
  if (!cin) return true;
  const normalized = cin.trim().toUpperCase();
  if (
    normalized.length === 0 ||
    normalized.startsWith("[VERIFY") ||
    normalized.startsWith("[INSERT")
  ) {
    return true;
  }
  return !COMPANY_CONFIG.cinVerified && normalized === COMPANY_CONFIG.cin.toUpperCase();
}

export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : COMPANY_CONFIG.phoneHref;
}

export function toMailtoHref(email: string): string {
  const trimmed = email.trim();
  return trimmed && trimmed.includes("@") ? `mailto:${trimmed}` : COMPANY_CONFIG.emailHref;
}

export function toGoogleMapsDirectionsUrl(address: string): string {
  const target = address.trim() || DIRECTIONS_ADDRESS;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}`;
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return COMPANY_CONFIG.website;
}
