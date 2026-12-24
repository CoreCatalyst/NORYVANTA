import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Layers,
  Lock,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Workflow,
  Zap,
  Cloud,
  Code2,
  Award,
  Handshake,
} from "lucide-react";
import { HeroSection } from "@/components/homepage/hero-section";
import { TenderExplorer } from "@/components/tenders/tender-explorer";
import { DynamicIcon } from "@/components/shared/dynamic-icon";
import { FadeIn } from "@/components/shared/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getPublishedArticles,
  getPublishedServices,
  getPublishedTenders,
  getSiteSettings,
} from "@/lib/data";
import { SocialLinks } from "@/components/shared/social-links";
import { getActiveSocialProfiles } from "@/lib/social-config";
import { formatDate, humanizeEnum } from "@/lib/utils";

const TECH_CAPABILITIES = [
  {
    icon: Sparkles,
    title: "Artificial Intelligence",
    desc: "RAG assistants, document intelligence, predictive models, and responsible guardrails.",
  },
  {
    icon: Workflow,
    title: "Automation",
    desc: "Event-driven workflows, approval orchestration, and scheduled operational pipelines.",
  },
  {
    icon: Cloud,
    title: "Cloud Computing",
    desc: "Containerized infrastructure, CI/CD pipelines, monitoring, and backup discipline.",
  },
  {
    icon: Database,
    title: "Data Engineering",
    desc: "Reliable ETL/ELT ingestion, relational warehousing, and governance-ready analytics.",
  },
  {
    icon: Code2,
    title: "Modern Web Technologies",
    desc: "TypeScript, Next.js App Router, React, accessible design systems, and fast APIs.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Software",
    desc: "Role-based access, audit trails, integration hubs, and modular domain architecture.",
  },
  {
    icon: Layers,
    title: "SaaS Architecture",
    desc: "Multi-tenant data boundaries, onboarding flows, observability, and API extensibility.",
  },
];

const WHY_CHOOSE = [
  {
    icon: Cpu,
    title: "Innovation-Driven Approach",
    desc: "We pair pragmatic engineering fundamentals with modern AI, automation, and cloud capabilities.",
  },
  {
    icon: Layers,
    title: "Scalable Technology",
    desc: "Clean, modular architectures built to expand smoothly as user demand and workflows grow.",
  },
  {
    icon: Users,
    title: "Customer-Centric Development",
    desc: "Every milestone is aligned with operational goals, stakeholder clarity, and measurable outcomes.",
  },
  {
    icon: Lock,
    title: "Secure Engineering",
    desc: "Validation, RBAC, audit logging, and safe file handling are built in from day one.",
  },
  {
    icon: Award,
    title: "Quality-Focused Delivery",
    desc: "Structured reviews, automated type checks, responsive QA, and readable documentation.",
  },
  {
    icon: Handshake,
    title: "Long-Term Technology Partnership",
    desc: "We support platforms beyond launch with maintenance, upgrades, and strategic guidance.",
  },
];

const PROCESS_STEPS = [
  { num: "01", title: "Discovery & Consultation", desc: "Understand business context, objectives, constraints, and users." },
  { num: "02", title: "Requirement Analysis", desc: "Translate needs into prioritized functional and technical specifications." },
  { num: "03", title: "Planning & Architecture", desc: "Design data models, API contracts, security boundaries, and roadmap." },
  { num: "04", title: "Design & Development", desc: "Craft accessible UI systems and ship clean, modular code iteratively." },
  { num: "05", title: "Testing & Quality Assurance", desc: "Verify functionality, security checks, responsiveness, and edge cases." },
  { num: "06", title: "Deployment", desc: "Release via reproducible builds with environment hardening and monitoring." },
  { num: "07", title: "Maintenance & Support", desc: "Provide ongoing enhancements, updates, backups, and operational care." },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, { tenders }, articles, settings] = await Promise.all([
    getPublishedServices(),
    getPublishedTenders(),
    getPublishedArticles(),
    getSiteSettings(),
  ]);
  const socialProfiles = getActiveSocialProfiles(settings);

  return (
    <>
      {/* A. Hero Section */}
      <HeroSection />

      {/* B. Company Introduction */}
      <section className="bg-[#F5F8FA] border-b border-[#E5EAF0] py-16 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <FadeIn>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-3">
                  Who We Are
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-[#123653] leading-tight">
                  Engineering clarity for modern digital enterprises.
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-5">
                <p className="text-base leading-relaxed text-[#172D42]">
                  <strong>Noryvanta Global Private Limited</strong> operates under the{" "}
                  <strong>NORYVANTA</strong> brand as a technology-driven organization dedicated to
                  digital innovation, disciplined software engineering, and practical business
                  transformation. We partner with startups, SMEs, and growing enterprises to build
                  dependable web platforms, mobile apps, AI-assisted workflows, SaaS products, and
                  analytics ecosystems.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  {[
                    { icon: Target, title: "Digital Innovation", text: "Turning ideas into maintainable software products." },
                    { icon: Zap, title: "Software Engineering", text: "Clean TypeScript, APIs, cloud & database craft." },
                    { icon: Rocket, title: "Business Transformation", text: "Streamlining operations through automation & BI." },
                  ].map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={pillar.title}
                        className="rounded-xl border border-[#E5EAF0] bg-white p-4"
                      >
                        <Icon className="h-5 w-5 text-[#1597A8] mb-2.5" aria-hidden="true" />
                        <p className="text-sm font-bold text-[#123653]">{pillar.title}</p>
                        <p className="text-xs text-[#52606F] mt-1 leading-relaxed">{pillar.text}</p>
                      </div>
                    );
                  })}
                </div>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7886] hover:text-[#123653] transition-colors"
                >
                  Learn more about Noryvanta
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* C. Our Core Services (all 10 cards) */}
      <section className="bg-white py-20 lg:py-24" id="services">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-3">
                Our Core Services
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">
                End-to-end technology capabilities under one roof.
              </h2>
              <p className="mt-3 text-base text-[#52606F]">
                Ten specialized practices structured to deliver secure, scalable, and maintainable
                digital solutions.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/services">
                Explore All Services
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </FadeIn>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {services.map((service, idx) => (
              <FadeIn key={service.slug} delay={Math.min(idx * 0.03, 0.25)}>
                <div className="group flex h-full flex-col rounded-[14px] border border-[#E5EAF0] bg-white p-5 shadow-[0_1px_2px_rgba(18,54,83,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1597A8]/45 hover:shadow-[0_14px_28px_-14px_rgba(18,54,83,0.14)]">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F8FA] border border-[#E5EAF0] text-[#1597A8] transition-colors group-hover:bg-[#123653] group-hover:border-[#123653] group-hover:text-white">
                    <DynamicIcon name={service.iconName} className="h-5 w-5" />
                  </div>
                  <h3 className="text-[15px] font-bold text-[#123653] leading-snug">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#52606F] flex-1">
                    {service.shortDescription}
                  </p>
                  <Link
                    href={`/services/${service.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0E7886] transition-colors group-hover:text-[#123653]"
                  >
                    Learn More
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* D. Technology & Innovation */}
      <section className="bg-[#F5F8FA] border-y border-[#E5EAF0] py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <FadeIn className="lg:col-span-5 space-y-5 lg:sticky lg:top-32">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886]">
                Technology & Innovation
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">
                Modern stacks engineered for durability and speed.
              </h2>
              <p className="text-base leading-relaxed text-[#52606F]">
                We select proven, well-supported technologies rather than chasing hype—balancing
                rapid iteration with long-term operational stability and security compliance.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Python", "Docker", "REST APIs", "Tailwind CSS"].map(
                  (tech) => (
                    <Badge key={tech} variant="default" className="bg-white">
                      {tech}
                    </Badge>
                  )
                )}
              </div>
              <div className="pt-3 flex flex-wrap gap-3">
                <Button asChild size="sm">
                  <Link href="/solutions/ai-saas">Explore AI & SaaS</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/solutions/data-analytics">View BI Demo Dashboards</Link>
                </Button>
              </div>
            </FadeIn>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TECH_CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <FadeIn key={cap.title} delay={idx * 0.04}>
                    <div className="rounded-[14px] border border-[#E5EAF0] bg-white p-5 h-full">
                      <div className="flex items-center gap-3 mb-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1597A8]/10 text-[#0E7886]">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <h3 className="text-sm font-bold text-[#123653]">{cap.title}</h3>
                      </div>
                      <p className="text-xs leading-relaxed text-[#52606F]">{cap.desc}</p>
                    </div>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* E. Why Choose NORYVANTA? */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <FadeIn className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-3">
              Why Choose Noryvanta
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">
              Built on engineering rigor, transparency, and partnership.
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeIn key={item.title} delay={idx * 0.04}>
                  <div className="rounded-[14px] border border-[#E5EAF0] bg-[#F5F8FA]/55 p-6 h-full transition-colors hover:bg-white hover:border-[#1597A8]/35">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-[#E5EAF0] text-[#123653] mb-4">
                      <Icon className="h-5 w-5 text-[#1597A8]" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-bold text-[#123653]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#52606F]">{item.desc}</p>
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. Government Tender Opportunities */}
      <section className="bg-[#F5F8FA] border-y border-[#E5EAF0] py-20 lg:py-24" id="tenders">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-3">
                Government Tender Opportunities
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">
                Track verified public-sector technology tenders.
              </h2>
              <p className="mt-2 text-base text-[#52606F]">
                Filter procurement notices by state, department, category, status, or closing date—with
                direct links to official government portals.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/tenders">
                Open Full Tender Portal
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </FadeIn>

          <TenderExplorer tenders={tenders} compact showPortalDirectory />
        </div>
      </section>

      {/* G. Our Development Process */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <FadeIn className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-3">
              Our Development Process
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">
              A structured seven-stage delivery lifecycle.
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROCESS_STEPS.map((step, idx) => (
              <FadeIn key={step.num} delay={idx * 0.04}>
                <div className="relative rounded-[14px] border border-[#E5EAF0] bg-white p-5 h-full">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#123653] text-xs font-bold text-white">
                      {step.num}
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-[#1597A8]" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-bold text-[#123653]">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52606F]">{step.desc}</p>
                </div>
              </FadeIn>
            ))}
            <FadeIn delay={0.3}>
              <div className="flex flex-col justify-between rounded-[14px] border border-[#1597A8]/30 bg-gradient-to-br from-[#F5F8FA] to-[#36B7D5]/10 p-5 h-full">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#0E7886]">
                    Ready to Begin?
                  </p>
                  <p className="mt-2 text-base font-bold text-[#123653]">
                    Share your scope for a structured discovery session.
                  </p>
                </div>
                <Button asChild size="sm" className="mt-4 w-fit">
                  <Link href="/quote">
                    Start Discovery
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* H. Latest Insights */}
      <section className="bg-[#F5F8FA] border-t border-[#E5EAF0] py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <FadeIn className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886] mb-3">
                Latest Insights
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">
                Perspectives on AI, engineering & transformation.
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href="/insights">
                Visit Knowledge Centre
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {articles.slice(0, 3).map((article, idx) => (
              <FadeIn key={article.slug} delay={idx * 0.05}>
                <article className="flex h-full flex-col rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-[0_1px_2px_rgba(18,54,83,0.04)] transition-all hover:border-[#1597A8]/45 hover:shadow-[0_14px_28px_-14px_rgba(18,54,83,0.12)]">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge variant="teal">{humanizeEnum(article.category)}</Badge>
                    {article.isDemo && <Badge variant="neutral">Sample</Badge>}
                  </div>
                  <h3 className="text-lg font-bold text-[#123653] leading-snug">
                    <Link
                      href={`/insights/${article.slug}`}
                      className="hover:text-[#0E7886] transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#52606F] flex-1">
                    {article.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#E5EAF0] pt-4 text-xs text-[#52606F]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {article.readTimeMins} min read
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                      {formatDate(article.publishedAt)}
                    </span>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* I. Call to Action */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <FadeIn>
            <div className="relative overflow-hidden rounded-3xl border border-[#123653]/12 bg-gradient-to-br from-[#123653] via-[#123653] to-[#0E7886] px-6 py-14 sm:px-12 lg:px-16 text-white shadow-[0_24px_48px_-20px_rgba(18,54,83,0.35)]">
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(54,183,213,0.3)_0%,transparent_70%)]"
                aria-hidden="true"
              />
              <div className="relative max-w-2xl space-y-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7CE0F4]">
                  Partner With Noryvanta
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-white leading-tight">
                  Have an Idea? Let&apos;s Build Something Extraordinary.
                </h2>
                <p className="text-base text-white/85 leading-relaxed">
                  Discuss your product roadmap, automation goals, custom software requirements, or
                  analytics architecture with our engineering team.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button
                    asChild
                    size="lg"
                    className="bg-white text-[#123653] hover:bg-[#F5F8FA]"
                  >
                    <Link href="/contact">Contact Our Team</Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-white/35 bg-transparent text-white hover:bg-white/12 hover:text-white hover:border-white/60"
                  >
                    <Link href="/quote">Request a Consultation</Link>
                  </Button>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Subtle Social Connection Strip near footer */}
      {socialProfiles.length > 0 && (
        <section className="bg-white border-t border-[#E5EAF0] py-10">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0E7886]">
                Connect With {settings.brandName}
              </p>
              <p className="text-sm text-[#52606F] mt-1">
                Follow official engineering repositories and company updates.
              </p>
            </div>
            <SocialLinks profiles={socialProfiles} variant="pill" />
          </div>
        </section>
      )}
    </>
  );
}
