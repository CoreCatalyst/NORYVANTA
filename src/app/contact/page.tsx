import type { Metadata } from "next";
import { Mail, MapPin, Phone, ShieldAlert, Globe, ExternalLink, Building2, FileBadge2, MessageCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { SocialLinks } from "@/components/shared/social-links";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/data";
import {
  COMPANY_CONFIG,
  isCinPendingVerification,
  toMailtoHref,
  toTelHref,
} from "@/lib/company-config";
import {
  buildWhatsAppUrl,
  getActiveSocialProfiles,
  getResolvedMapsDirectionsUrl,
} from "@/lib/social-config";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with Noryvanta Global Private Limited (NORYVANTA) for software development, AI, SaaS, web & mobile applications, and data analytics inquiries.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const safeMapUrl =
    settings.googleMapsEmbedUrl &&
    (settings.googleMapsEmbedUrl.startsWith("https://www.google.com/maps/embed") ||
      settings.googleMapsEmbedUrl.startsWith("https://maps.google.com/"))
      ? settings.googleMapsEmbedUrl
      : process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL || "";

  const directionsUrl = getResolvedMapsDirectionsUrl(settings);
  const telHref = toTelHref(settings.businessPhone);
  const mailtoHref = toMailtoHref(settings.officialEmail);
  const socialProfiles = getActiveSocialProfiles(settings);
  const whatsappUrl = settings.whatsappEnabled
    ? buildWhatsAppUrl(settings.whatsappNumber || settings.businessPhone, settings.whatsappMessage)
    : null;

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Contact Us" }]} />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">Get in Touch</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Contact {COMPANY_CONFIG.brandName}
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Reach <strong>{settings.legalCompanyName}</strong> for project consultations,
              software development inquiries, AI & SaaS engagements, or technology partnerships.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#123653]">Corporate Contact Details</h2>
                {isCinPendingVerification(settings.cin) && (
                  <Badge variant="warning">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    CIN Pending MCA Verification
                  </Badge>
                )}
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5EAF0] text-[#0E7886]">
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#52606F]">Legal Company Name</p>
                    <p className="font-semibold text-[#123653]">{settings.legalCompanyName}</p>
                    <p className="text-[11px] font-medium text-[#0E7886] mt-0.5">
                      Brand: {COMPANY_CONFIG.brandName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5EAF0] text-[#0E7886]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#52606F]">Official Enquiry Email</p>
                    <a
                      href={mailtoHref}
                      className="font-semibold text-[#0E7886] hover:text-[#123653] hover:underline break-all"
                    >
                      {settings.officialEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5EAF0] text-[#0E7886]">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-1.5">
                    <div>
                      <p className="text-xs font-semibold text-[#52606F]">Office Contact Number</p>
                      <a
                        href={telHref}
                        className="font-semibold text-[#0E7886] hover:text-[#123653] hover:underline"
                      >
                        {settings.businessPhone}
                      </a>
                    </div>
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF0] bg-white px-3 py-1 text-xs font-semibold text-[#123653] transition-colors hover:border-[#1597A8] hover:text-[#0E7886]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                        WhatsApp Click-to-Chat
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-[#E5EAF0] text-[#0E7886]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-semibold text-[#52606F]">Registered Office Address</p>
                      <p className="font-semibold text-[#123653] leading-relaxed">
                        {settings.registeredAddress}
                      </p>
                    </div>
                    <Button asChild variant="outline" size="sm">
                      <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                        Get Google Maps Directions
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#E5EAF0] pt-4">
                  <div className="rounded-xl border border-[#E5EAF0] bg-white p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#52606F]">
                      <FileBadge2 className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                      CIN Number
                    </p>
                    <p
                      className={`mt-1 font-mono text-xs font-semibold break-all ${
                        isCinPendingVerification(settings.cin)
                          ? "text-amber-900"
                          : "text-[#123653]"
                      }`}
                    >
                      {settings.cin}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5EAF0] bg-white p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#52606F]">
                      <FileBadge2 className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                      GSTIN
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#123653] break-all">
                      {settings.gstin}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#E5EAF0] pt-3">
                <a
                  href={COMPANY_CONFIG.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E7886] hover:text-[#123653] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  {COMPANY_CONFIG.website}
                </a>
              </div>
            </div>

            {/* Separate Social Media Section */}
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 space-y-3">
              <div>
                <h2 className="text-base font-bold text-[#123653]">Follow NORYVANTA</h2>
                <p className="text-xs text-[#52606F] mt-0.5">
                  Official configured profiles. Unconfigured platforms stay hidden until added in Admin Settings.
                </p>
              </div>
              {socialProfiles.length > 0 ? (
                <SocialLinks profiles={socialProfiles} variant="card" />
              ) : (
                <p className="text-xs text-[#52606F]">
                  No social profiles are currently enabled.
                </p>
              )}
            </div>

            {/* Conditional Google Maps Embed (no invented coordinates) */}
            {safeMapUrl ? (
              <div className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA]">
                <iframe
                  title="Noryvanta Office Location Map"
                  src={safeMapUrl}
                  width="100%"
                  height="260"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block w-full border-0"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-5 text-xs text-[#52606F] space-y-2">
                <p className="font-bold text-[#123653]">Office Directions</p>
                <p>
                  Open directions directly in Google Maps using our registered Nagpur office address
                  without relying on approximate map coordinates.
                </p>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0E7886] hover:text-[#123653] hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          {/* Contact & Business Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(18,54,83,0.04)]">
              <h2 className="text-2xl font-bold text-[#123653] mb-1">Send Us a Message</h2>
              <p className="text-sm text-[#52606F] mb-6">
                Protected by client- and server-side validation, rate limiting, and honeypot spam checks.
              </p>
              <InquiryForm
                defaultType="CONTACT"
                sourcePath="/contact"
                submitLabel="Send Message"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
