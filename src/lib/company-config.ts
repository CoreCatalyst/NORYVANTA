/**
 * Centralized official corporate configuration for Noryvanta Global Solutions.
 * Single source of truth used across UI components, default database settings,
 * SEO metadata, sitemap/robots, and Schema.org structured data.
 */

const FULL_ADDRESS =
  "Plot No. 32, New Subhedar Road, Ayodhya Nagar, Nagpur - 440024, Maharashtra, India";

export const COMPANY_CONFIG = {
  brandName: "NORYVANTA",
  companyName: "Noryvanta Global Solutions",
  displayTitle: "NORYVANTA Global Solutions",
  tagline: "Innovating Today. Empowering Tomorrow.",
  description:
    "Technology, Software Development, AI, SaaS, Web and Mobile Application Development and Data Analytics.",
  copyrightNotice: "© 2026 NORYVANTA Global Solutions. All Rights Reserved.",
  cin: "U63122ME2026PTC477432",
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
  phone: "+91 7507897697",
  phoneHref: "tel:+917507897697",
  email: "support@noryvantaglobal.com",
  emailHref: "mailto:support@noryvantaglobal.com",
  website: "https://noryvantaglobal.com",
  github: "https://github.com/CoreCatalyst/NORYVANTA",
  // Built directly from the verified street address (no invented coordinates or pins).
  googleMapsDirectionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    FULL_ADDRESS
  )}`,
  seoKeywords:
    "NORYVANTA, Noryvanta Global Solutions, IT consulting, software development, AI, SaaS, web application development, mobile application development, data analytics, Nagpur, India",
} as const;

export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : COMPANY_CONFIG.phoneHref;
}

export function toMailtoHref(email: string): string {
  const trimmed = email.trim();
  return trimmed && trimmed.includes("@") ? `mailto:${trimmed}` : COMPANY_CONFIG.emailHref;
}

export function toGoogleMapsDirectionsUrl(address: string): string {
  const target = address.trim() || COMPANY_CONFIG.address;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}`;
}

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return COMPANY_CONFIG.website;
}
