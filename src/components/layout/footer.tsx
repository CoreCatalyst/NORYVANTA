import Link from "next/link";
import { Mail, Phone, MapPin, ShieldAlert, ArrowUpRight, Linkedin, Github, Youtube, Globe, ExternalLink } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { CookiePreferencesTrigger } from "@/components/shared/cookie-consent";
import type { SiteSettingsDTO, ServiceDTO } from "@/lib/data";
import { isPlaceholderValue, safeExternalUrl } from "@/lib/utils";
import {
  COMPANY_CONFIG,
  isCinPendingVerification,
  toGoogleMapsDirectionsUrl,
  toMailtoHref,
  toTelHref,
} from "@/lib/company-config";

export function Footer({
  settings,
  services,
}: {
  settings: SiteSettingsDTO;
  services: ServiceDTO[];
}) {
  const socials = [
    { label: "LinkedIn", url: safeExternalUrl(settings.linkedinUrl), icon: Linkedin },
    { label: "X / Twitter", url: safeExternalUrl(settings.twitterUrl), icon: Globe },
    { label: "GitHub", url: safeExternalUrl(settings.githubUrl || COMPANY_CONFIG.github), icon: Github },
    { label: "YouTube", url: safeExternalUrl(settings.youtubeUrl), icon: Youtube },
  ].filter((s) => Boolean(s.url));

  const legalRows = [
    { label: "Legal Company Name", value: settings.legalCompanyName },
    { label: "CIN", value: settings.cin },
    { label: "GSTIN", value: settings.gstin },
    ...(settings.incorporationDate && !isPlaceholderValue(settings.incorporationDate)
      ? [{ label: "Incorporation Date", value: settings.incorporationDate }]
      : [{ label: "Official Website", value: COMPANY_CONFIG.website, href: COMPANY_CONFIG.website }]),
  ];

  const mapsUrl = toGoogleMapsDirectionsUrl(settings.registeredAddress);

  return (
    <footer className="border-t border-[#E5EAF0] bg-[#F5F8FA] text-[#172D42]">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 pt-16 pb-10">
        {/* Top grid */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center" aria-label="NORYVANTA Home">
              <BrandLogo variant="full" size="md" showDescriptor />
            </Link>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0E7886]">
              {settings.tagline}
            </p>
            <p className="text-sm font-medium text-[#123653]">
              Operated by {settings.legalCompanyName}.
            </p>
            <p className="text-sm leading-relaxed text-[#52606F] max-w-sm">
              Delivering innovative software development, AI, SaaS, web and mobile application
              development, cloud engineering, and data analytics solutions.
            </p>
            {socials.length > 0 ? (
              <div className="flex items-center gap-2 pt-1">
                {socials.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.label}
                      href={s.url!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5EAF0] bg-white text-[#123653] transition-colors hover:border-[#1597A8] hover:text-[#0E7886]"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            ) : (
              <p className="text-[11px] text-[#52606F]">
                Social links can be configured in the Admin Settings panel.
              </p>
            )}
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#123653] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Home", href: "/" },
                { label: "About Us", href: "/about" },
                { label: "Solutions", href: "/solutions" },
                { label: "Government Tenders", href: "/tenders" },
                { label: "Insights", href: "/insights" },
                { label: "Careers", href: "/careers" },
                { label: "Company Profile", href: "/company-profile" },
                { label: "Contact Us", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#52606F] transition-colors hover:text-[#123653]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#123653] mb-4">
              Core Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {services.slice(0, 7).map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="text-[#52606F] transition-colors hover:text-[#123653]"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1 font-semibold text-[#0E7886] hover:text-[#123653]"
                >
                  View all 10 services
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter & Contact */}
          <div className="lg:col-span-3 space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#123653] mb-3">
                Updates & Insights
              </h3>
              <p className="text-xs text-[#52606F] mb-3">
                Receive technology insights, software engineering notes, and company updates.
              </p>
              <NewsletterForm source="footer" />
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#E5EAF0] text-xs text-[#52606F]">
              <a
                href={toMailtoHref(settings.officialEmail)}
                className="flex items-start gap-2 transition-colors hover:text-[#123653]"
              >
                <Mail className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#0E7886]" aria-hidden="true" />
                <span>{settings.officialEmail}</span>
              </a>
              <a
                href={toTelHref(settings.businessPhone)}
                className="flex items-start gap-2 transition-colors hover:text-[#123653]"
              >
                <Phone className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#0E7886]" aria-hidden="true" />
                <span>{settings.businessPhone}</span>
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 transition-colors hover:text-[#123653]"
              >
                <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#0E7886]" aria-hidden="true" />
                <span>
                  {settings.registeredAddress}
                  <span className="ml-1 inline-flex items-center gap-0.5 font-semibold text-[#0E7886]">
                    Directions
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Dedicated Legal Company Information Card */}
        <div className="mt-12 rounded-2xl border border-[#E5EAF0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#123653]">
              Company Legal Information
            </h3>
            {isCinPendingVerification(settings.cin) && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                CIN Pending MCA Certificate Verification
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {legalRows.map((row) => {
              const placeholder =
                isPlaceholderValue(row.value) ||
                (row.label === "CIN" && isCinPendingVerification(row.value));
              return (
                <div key={row.label} className="space-y-0.5">
                  <p className="font-semibold text-[#52606F]">{row.label}</p>
                  {"href" in row && row.href ? (
                    <a
                      href={row.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#0E7886] hover:text-[#123653] hover:underline break-all"
                    >
                      {row.value}
                    </a>
                  ) : (
                    <p
                      className={
                        placeholder
                          ? "font-mono text-[11px] text-amber-900"
                          : "font-semibold text-[#172D42] break-words"
                      }
                    >
                      {row.value}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col gap-4 border-t border-[#E5EAF0] pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-[#52606F]">
            {COMPANY_CONFIG.copyrightNotice}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#52606F]">
            <Link href="/policies/terms-and-conditions" className="hover:text-[#123653]">
              Terms & Conditions
            </Link>
            <Link href="/policies/privacy-policy" className="hover:text-[#123653]">
              Privacy Policy
            </Link>
            <Link href="/policies/cookie-policy" className="hover:text-[#123653]">
              Cookie Policy
            </Link>
            <Link href="/policies/disclaimer" className="hover:text-[#123653]">
              Disclaimer
            </Link>
            <Link href="/policies" className="hover:text-[#123653]">
              All Policies
            </Link>
            <CookiePreferencesTrigger />
            <Link href="/admin/login" className="font-semibold text-[#123653] hover:text-[#0E7886]">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
