import type { Metadata } from "next";
import Link from "next/link";
import { Download, FileText, ShieldAlert } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BrandLogo } from "@/components/shared/brand-logo";
import { PrintProfileButton } from "@/components/shared/print-profile-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getActiveCompanyProfilePdf,
  getPublishedServices,
  getSiteSettings,
} from "@/lib/data";
import { formatBytes, formatDate, isPlaceholderValue } from "@/lib/utils";
import {
  COMPANY_CONFIG,
  isCinPendingVerification,
  toMailtoHref,
  toTelHref,
} from "@/lib/company-config";
import { getResolvedMapsDirectionsUrl } from "@/lib/social-config";

export const metadata: Metadata = {
  title: "Company Profile",
  description:
    "Corporate overview, brand identity, vision, mission, core values, services, and downloadable Company Profile for NORYVANTA (Noryvanta Global Private Limited).",
};

export const dynamic = "force-dynamic";

export default async function CompanyProfilePage() {
  const [settings, services, activePdf] = await Promise.all([
    getSiteSettings(),
    getPublishedServices(),
    getActiveCompanyProfilePdf(),
  ]);

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14 print:bg-white">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
          <div className="print:hidden">
            <Breadcrumbs items={[{ label: "Company Profile" }]} />
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-4">
              <BrandLogo variant="full" size="lg" showDescriptor />
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0E7886]">
                {settings.tagline}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">
                Corporate Company Profile
              </h1>
              <p className="text-sm text-[#52606F]">
                Operated by <strong className="text-[#123653]">{settings.legalCompanyName}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-3 print:hidden">
              {activePdf ? (
                <Button asChild>
                  <a href={`/api/files/${activePdf.fileId}`}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download PDF ({activePdf.version})
                  </a>
                </Button>
              ) : (
                <Button asChild variant="secondary">
                  <Link href="/admin/login">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    Upload PDF in Admin
                  </Link>
                </Button>
              )}
              <PrintProfileButton />
            </div>
          </div>

          {activePdf ? (
            <p className="mt-4 text-xs text-[#52606F] print:hidden">
              Latest published file: <strong>{activePdf.originalName}</strong> (
              {formatBytes(activePdf.sizeBytes)}) · Updated {formatDate(activePdf.publishedAt)}
            </p>
          ) : (
            <p className="mt-4 text-xs text-[#52606F] print:hidden">
              No downloadable PDF has been uploaded yet. Use <strong>Print / Save as PDF</strong> or
              upload the official brochure PDF in the Admin Dashboard.
            </p>
          )}
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 space-y-10">
          {/* Brand Identity & Intro */}
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-7 space-y-5">
            <h2 className="text-2xl font-bold text-[#123653]">Brand Identity & Introduction</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4">
                <dt className="text-xs font-semibold text-[#52606F]">Brand Name</dt>
                <dd className="mt-1 font-extrabold text-[#123653]">{COMPANY_CONFIG.brandName}</dd>
              </div>
              <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4">
                <dt className="text-xs font-semibold text-[#52606F]">Legal Company Name</dt>
                <dd className="mt-1 font-bold text-[#123653]">{COMPANY_CONFIG.companyName}</dd>
              </div>
              <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4">
                <dt className="text-xs font-semibold text-[#52606F]">Brand Descriptor</dt>
                <dd className="mt-1 font-semibold text-[#123653]">{COMPANY_CONFIG.brandDescriptor}</dd>
              </div>
              <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4">
                <dt className="text-xs font-semibold text-[#52606F]">Tagline</dt>
                <dd className="mt-1 font-semibold text-[#0E7886]">{COMPANY_CONFIG.tagline}</dd>
              </div>
            </dl>
            <p className="text-sm sm:text-base leading-relaxed text-[#172D42]">
              {settings.legalCompanyName} operates under the <strong>{COMPANY_CONFIG.brandName}</strong>{" "}
              brand as an Information Technology, Software Development, AI, SaaS, Data Analytics,
              and Digital Transformation company dedicated to building dependable, scalable, and
              security-first digital solutions.
            </p>
          </div>

          {/* Vision / Mission / Values */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6">
              <h2 className="text-lg font-bold text-[#123653] mb-2">Vision</h2>
              <p className="text-sm text-[#52606F] leading-relaxed">
                To be a trusted global technology partner delivering thoughtful engineering and
                intelligent digital platforms.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6">
              <h2 className="text-lg font-bold text-[#123653] mb-2">Mission</h2>
              <p className="text-sm text-[#52606F] leading-relaxed">
                To design, engineer, and support scalable software, AI, cloud, and analytics
                systems that empower modern businesses.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6">
              <h2 className="text-lg font-bold text-[#123653] mb-2">Core Values</h2>
              <p className="text-sm text-[#52606F] leading-relaxed">
                Pragmatic innovation, security & integrity, architectural clarity, and long-term
                partnership accountability.
              </p>
            </div>
          </div>

          {/* Services Matrix */}
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-7">
            <h2 className="text-2xl font-bold text-[#123653] mb-5">Core Services & Business Activities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map((s, idx) => (
                <div key={s.slug} className="flex items-start gap-3 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4">
                  <span className="font-mono text-xs font-bold text-[#0E7886] mt-0.5">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#123653]">{s.title}</h3>
                    <p className="text-xs text-[#52606F] mt-1">{s.shortDescription}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technology Capabilities */}
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-7">
            <h2 className="text-2xl font-bold text-[#123653] mb-4">Technology Capabilities</h2>
            <div className="flex flex-wrap gap-2">
              {[
                "Artificial Intelligence & RAG",
                "Workflow Automation",
                "SaaS Multi-Tenant Architecture",
                "Next.js & React",
                "TypeScript & Node.js",
                "Android & iOS Engineering",
                "PostgreSQL & Prisma ORM",
                "Data Engineering & BI Dashboards",
                "REST APIs & Webhooks",
                "Cloud Computing & Docker",
                "Security & RBAC Engineering",
              ].map((cap) => (
                <Badge key={cap} variant="teal">
                  {cap}
                </Badge>
              ))}
            </div>
          </div>

          {/* Registration & Corporate Contact */}
          <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <h2 className="text-xl font-bold text-[#123653]">
                Registration & Corporate Contact Details
              </h2>
              {isCinPendingVerification(settings.cin) && (
                <Badge variant="warning">
                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                  CIN Pending MCA Verification
                </Badge>
              )}
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              {([
                { label: "Brand Name", value: COMPANY_CONFIG.brandName },
                { label: "Legal Company Name", value: settings.legalCompanyName },
                { label: "CIN", value: settings.cin },
                { label: "GSTIN", value: settings.gstin },
                ...(settings.incorporationDate && !isPlaceholderValue(settings.incorporationDate)
                  ? [{ label: "Incorporation Date", value: settings.incorporationDate }]
                  : []),
                {
                  label: "Official Email",
                  value: settings.officialEmail,
                  href: toMailtoHref(settings.officialEmail),
                },
                {
                  label: "Business Phone",
                  value: settings.businessPhone,
                  href: toTelHref(settings.businessPhone),
                },
                {
                  label: "Official Website",
                  value: COMPANY_CONFIG.website,
                  href: COMPANY_CONFIG.website,
                  external: true,
                },
                {
                  label: "Registered Office Address",
                  value: settings.registeredAddress,
                  href: getResolvedMapsDirectionsUrl(settings),
                  external: true,
                },
                {
                  label: "GitHub Repository",
                  value: settings.githubUrl || COMPANY_CONFIG.github,
                  href: settings.githubUrl || COMPANY_CONFIG.github,
                  external: true,
                },
              ] as { label: string; value: string; href?: string; external?: boolean }[]).map(
                (item) => {
                  const isPh =
                    isPlaceholderValue(item.value) ||
                    (item.label === "CIN" && isCinPendingVerification(item.value));
                  return (
                    <div key={item.label} className="rounded-xl border border-[#E5EAF0] bg-white p-4">
                      <dt className="text-xs font-semibold text-[#52606F]">{item.label}</dt>
                      <dd
                        className={`mt-1 break-words ${
                          isPh
                            ? "font-mono text-xs text-amber-900"
                            : "font-semibold text-[#123653]"
                        }`}
                      >
                        {item.href && !isPh ? (
                          <a
                            href={item.href}
                            target={item.external ? "_blank" : undefined}
                            rel={item.external ? "noopener noreferrer" : undefined}
                            className="text-[#0E7886] hover:text-[#123653] hover:underline"
                          >
                            {item.value}
                          </a>
                        ) : (
                          item.value
                        )}
                      </dd>
                    </div>
                  );
                }
              )}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
