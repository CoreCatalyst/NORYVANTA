import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/layout/footer";
import { CookieConsentBanner } from "@/components/shared/cookie-consent";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { getPublishedServices, getSiteSettings } from "@/lib/data";
import {
  COMPANY_CONFIG,
  getSiteUrl,
  isCinPendingVerification,
} from "@/lib/company-config";
import { getActiveSocialProfiles } from "@/lib/social-config";
import { safeJsonLd } from "@/lib/api-error";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seoTitle || COMPANY_CONFIG.displayTitle,
      template: `%s | ${COMPANY_CONFIG.brandName}`,
    },
    description: settings.seoDescription || COMPANY_CONFIG.description,
    keywords: (settings.seoKeywords || COMPANY_CONFIG.seoKeywords)
      .split(",")
      .map((k) => k.trim()),
    alternates: {
      canonical: siteUrl,
    },
    openGraph: {
      type: "website",
      siteName: COMPANY_CONFIG.brandName,
      title: settings.seoTitle || COMPANY_CONFIG.displayTitle,
      description: settings.seoDescription || COMPANY_CONFIG.description,
      url: siteUrl,
      images: [
        {
          url: "/images/hero-platform.webp",
          width: 1152,
          height: 864,
          alt: COMPANY_CONFIG.displayTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle || COMPANY_CONFIG.displayTitle,
      description: settings.seoDescription || COMPANY_CONFIG.description,
      images: ["/images/hero-platform.webp"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    getPublishedServices(),
  ]);

  const siteUrl = getSiteUrl();
  const gaId = settings.gaMeasurementId || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
  const sameAs = getActiveSocialProfiles(settings).map((p) => p.url);

  const postalAddress = {
    "@type": "PostalAddress",
    streetAddress: COMPANY_CONFIG.addressParts.streetAddress,
    addressLocality: COMPANY_CONFIG.addressParts.addressLocality,
    addressRegion: COMPANY_CONFIG.addressParts.addressRegion,
    postalCode: COMPANY_CONFIG.addressParts.postalCode,
    addressCountry: COMPANY_CONFIG.addressParts.addressCountry,
  };

  const identifiers = [
    ...(!isCinPendingVerification(settings.cin)
      ? [{ "@type": "PropertyValue", name: "CIN", value: settings.cin }]
      : []),
    { "@type": "PropertyValue", name: "GSTIN", value: settings.gstin || COMPANY_CONFIG.gstin },
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: COMPANY_CONFIG.brandName,
        legalName: settings.legalCompanyName || COMPANY_CONFIG.companyName,
        brand: {
          "@type": "Brand",
          name: COMPANY_CONFIG.brandName,
          slogan: settings.tagline || COMPANY_CONFIG.tagline,
        },
        url: siteUrl,
        logo: `${siteUrl}/assets/noryvanta-logo-symbol.webp`,
        slogan: settings.tagline || COMPANY_CONFIG.tagline,
        description: settings.seoDescription || COMPANY_CONFIG.description,
        telephone: settings.businessPhone || COMPANY_CONFIG.phone,
        email: settings.officialEmail || COMPANY_CONFIG.email,
        address: postalAddress,
        taxID: settings.gstin || COMPANY_CONFIG.gstin,
        identifier: identifiers,
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer support",
            telephone: settings.businessPhone || COMPANY_CONFIG.phone,
            email: settings.officialEmail || COMPANY_CONFIG.email,
            areaServed: "IN",
            availableLanguage: ["en"],
          },
        ],
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        "@type": "LocalBusiness",
        "@id": `${siteUrl}/#localbusiness`,
        name: COMPANY_CONFIG.brandName,
        legalName: settings.legalCompanyName || COMPANY_CONFIG.companyName,
        url: siteUrl,
        image: `${siteUrl}/images/hero-platform.webp`,
        description: settings.seoDescription || COMPANY_CONFIG.description,
        telephone: settings.businessPhone || COMPANY_CONFIG.phone,
        email: settings.officialEmail || COMPANY_CONFIG.email,
        address: postalAddress,
        parentOrganization: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen flex flex-col bg-white text-[#172D42] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#123653] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}
        />
        <Navbar tagline={settings.tagline} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer settings={settings} services={services} />
        <WhatsAppButton
          enabled={settings.whatsappEnabled}
          phoneNumber={settings.whatsappNumber || settings.businessPhone}
          message={settings.whatsappMessage}
        />
        <CookieConsentBanner gaMeasurementId={gaId} />
      </body>
    </html>
  );
}
