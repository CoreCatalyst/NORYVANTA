import type { Metadata } from "next";
import Link from "next/link";
import {
  Compass,
  Eye,
  HeartHandshake,
  Lightbulb,
  Lock,
  ShieldAlert,
  Sparkles,
  Target,
  Users,
  ArrowRight,
  Cpu,
  Cloud,
  Database,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/data";
import { isPlaceholderValue } from "@/lib/utils";
import {
  COMPANY_CONFIG,
  isCinPendingVerification,
  toMailtoHref,
  toTelHref,
} from "@/lib/company-config";
import { getResolvedMapsDirectionsUrl } from "@/lib/social-config";

export const metadata: Metadata = {
  title: "About NORYVANTA",
  description:
    "Noryvanta Global Private Limited operates under the NORYVANTA brand, focused on software development, AI, SaaS, digital transformation, and technology services.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const settings = await getSiteSettings();

  const legalFields: { label: string; value: string; href?: string; external?: boolean }[] = [
    { label: "Brand Name", value: settings.brandName || COMPANY_CONFIG.brandName },
    { label: "Legal Company Name", value: settings.legalCompanyName || COMPANY_CONFIG.companyName },
    { label: "Brand Descriptor", value: COMPANY_CONFIG.brandDescriptor },
    { label: "CIN", value: settings.cin },
    { label: "GSTIN", value: settings.gstin },
    ...(settings.incorporationDate && !isPlaceholderValue(settings.incorporationDate)
      ? [{ label: "Incorporation Date", value: settings.incorporationDate }]
      : []),
    {
      label: "Official Website",
      value: COMPANY_CONFIG.website,
      href: COMPANY_CONFIG.website,
      external: true,
    },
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
  ];

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14 lg:py-18">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "About Us" }]} />
          <div className="max-w-3xl space-y-4">
            <Badge variant="teal">About {COMPANY_CONFIG.brandName}</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653] leading-tight">
              About {COMPANY_CONFIG.brandName}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#52606F]">
              Noryvanta Global Private Limited is a technology-driven company operating under the
              NORYVANTA brand, focused on software development, artificial intelligence, SaaS
              solutions, digital transformation and innovative technology services.
            </p>
          </div>
        </div>
      </section>

      {/* Story & Vision/Mission */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-2">
                Our Story & Overview
              </p>
              <h2 className="text-3xl font-extrabold text-[#123653]">
                Bridging strategic clarity with software craftsmanship.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-base leading-relaxed text-[#172D42]">
              <p>
                Modern businesses navigate rapidly changing digital expectations, fragmented tools,
                and emerging AI capabilities. Noryvanta Global Private Limited (operating under the{" "}
                <strong>NORYVANTA</strong> brand) was shaped around a simple
                conviction: technology should simplify operations, strengthen decision-making, and
                create durable value rather than unnecessary complexity.
              </p>
              <p className="text-[#52606F]">
                We approach every engagement—whether a custom enterprise platform, a customer-facing
                mobile app, an analytics dashboard, or a workflow automation integration—with clean
                architecture, transparent documentation, and security embedded from the earliest
                design review.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-8">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-[#E5EAF0] text-[#1597A8] mb-4">
                <Eye className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-bold text-[#123653]">Our Vision</h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#52606F]">
                To be a trusted global technology partner recognized for thoughtful engineering,
                intelligent digital platforms, and dependable long-term outcomes.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-8 shadow-[0_1px_2px_rgba(18,54,83,0.04)]">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1597A8]/10 text-[#0E7886] mb-4">
                <Target className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-bold text-[#123653]">Our Mission</h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#52606F]">
                To design, engineer, and maintain scalable software, AI, cloud, and analytics
                solutions that empower organizations to operate efficiently and innovate with
                confidence.
              </p>
            </div>
          </div>

          {/* Core Values */}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-2">
              Core Values
            </p>
            <h2 className="text-3xl font-extrabold text-[#123653] mb-8">
              Principles that guide every decision.
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { icon: Lightbulb, title: "Pragmatic Innovation", desc: "Adopt modern AI and cloud tooling where it delivers clear operational merit." },
                { icon: Lock, title: "Security & Integrity", desc: "Honor data privacy, honest communication, and disciplined access boundaries." },
                { icon: Compass, title: "Architectural Clarity", desc: "Build readable, modular systems teams can maintain and extend for years." },
                { icon: HeartHandshake, title: "Partnership Mindset", desc: "Measure success by client readiness, reliability, and lasting trust." },
              ].map((val) => {
                const Icon = val.icon;
                return (
                  <div key={val.title} className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
                    <Icon className="h-5 w-5 text-[#1597A8] mb-3" aria-hidden="true" />
                    <h3 className="text-base font-bold text-[#123653]">{val.title}</h3>
                    <p className="mt-2 text-sm text-[#52606F] leading-relaxed">{val.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Practice Teams (no fabricated leadership names) */}
          <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-2">
                  Engineering & Leadership Practices
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123653]">
                  Multidisciplinary capability structure.
                </h2>
                <p className="mt-2 text-sm text-[#52606F]">
                  Verified leadership biographies and team portraits can be published directly once
                  officially finalized. Below is how our delivery practices are organized.
                </p>
              </div>
              <Badge variant="neutral">Verified Bios Pending</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: Users, title: "Product & Architecture", desc: "Discovery, scoping, system blueprints, and UX direction." },
                { icon: Cpu, title: "AI & Data Science", desc: "Automation workflows, BI modeling, and applied ML integration." },
                { icon: Sparkles, title: "Full-Stack Engineering", desc: "Web, mobile, SaaS, API development, and automated QA." },
                { icon: Cloud, title: "Cloud & Security Ops", desc: "Deployments, access controls, backups, and reliability reviews." },
              ].map((team) => {
                const Icon = team.icon;
                return (
                  <div key={team.title} className="rounded-xl border border-[#E5EAF0] bg-white p-5">
                    <Icon className="h-5 w-5 text-[#1597A8] mb-3" aria-hidden="true" />
                    <h3 className="text-sm font-bold text-[#123653]">{team.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52606F]">{team.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Innovation Philosophy & Future Goals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-7 space-y-3">
              <div className="flex items-center gap-2 text-[#0E7886]">
                <Database className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-xl font-bold text-[#123653]">Innovation Philosophy</h2>
              </div>
              <p className="text-sm leading-relaxed text-[#52606F]">
                We favor verifiable engineering progress over marketing buzzwords: clean data
                models before AI layers, responsive accessible interfaces before decorative chrome,
                and automated security checks before production release.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-7 space-y-3">
              <div className="flex items-center gap-2 text-[#0E7886]">
                <Compass className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-xl font-bold text-[#123653]">Future Roadmap & Goals</h2>
              </div>
              <p className="text-sm leading-relaxed text-[#52606F]">
                As Noryvanta expands, our platform roadmap includes deeper client portal
                collaboration tools, milestone tracking, secure document rooms, billing integration,
                and specialized AI/analytics accelerators across enterprise domains.
              </p>
            </div>
          </div>

          {/* Company Legal Information */}
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-xl font-bold text-[#123653]">Company Information</h2>
                <p className="text-xs text-[#52606F] mt-0.5">
                  Official corporate registration and contact details managed centrally.
                </p>
              </div>
              {isCinPendingVerification(settings.cin) && (
                <Badge variant="warning">
                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                  CIN Pending MCA Verification
                </Badge>
              )}
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {legalFields.map((field) => {
                const isPh =
                  isPlaceholderValue(field.value) ||
                  (field.label === "CIN" && isCinPendingVerification(field.value));
                return (
                  <div key={field.label} className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4">
                    <dt className="text-xs font-semibold text-[#52606F]">{field.label}</dt>
                    <dd
                      className={`mt-1 text-sm break-words ${
                        isPh ? "font-mono text-xs text-amber-900" : "font-semibold text-[#123653]"
                      }`}
                    >
                      {field.href && !isPh ? (
                        <a
                          href={field.href}
                          target={field.external ? "_blank" : undefined}
                          rel={field.external ? "noopener noreferrer" : undefined}
                          className="text-[#0E7886] hover:text-[#123653] hover:underline"
                        >
                          {field.value}
                        </a>
                      ) : (
                        field.value
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {/* Bottom CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-7">
            <div>
              <h2 className="text-xl font-bold text-[#123653]">
                Download our overview or start a conversation.
              </h2>
              <p className="text-sm text-[#52606F] mt-1">
                Explore our structured Company Profile or reach out to our team.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link href="/company-profile">View Company Profile</Link>
              </Button>
              <Button asChild>
                <Link href="/contact">
                  Contact Us
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
