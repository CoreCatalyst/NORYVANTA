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
  // Must be verified against the MCA Certificate of Incorporation before publication.
  cin: "[VERIFY FROM MCA CERTIFICATE]",
  cinVerified: false,
  gstin: "27AAMCN2607B1ZQ",
  address: FULL_ADDRESS,
  addressParts: {
    streetAddress: "Plot No. 32, New Subhedar Road, Ayodhya Nagar",
    addressLocality: "Nagpur",
    addressRegion: "Maharashtra",
    postalCode: "440024",
    addressCountry: "IN",
    countryName: "India",
  },
  github: "https://github.com/CoreCatalyst/NORYVANTA",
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
  return (
    normalized.length === 0 ||
    normalized.startsWith("[VERIFY") ||
    normalized.startsWith("[INSERT")
  );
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
