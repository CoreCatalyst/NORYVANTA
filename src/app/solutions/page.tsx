import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, BrainCircuit, Smartphone } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { COMPANY_CONFIG } from "@/lib/company-config";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Explore NORYVANTA solutions by Noryvanta Global Private Limited across AI & SaaS platforms, Data Analytics & BI dashboards, and Web & Mobile Engineering.",
};

export default function SolutionsPage() {
  const pillars = [
    {
      icon: BrainCircuit,
      badge: "AI & Cloud Products",
      title: "AI & SaaS Solutions",
      desc: "Intelligent workflows, retrieval-augmented copilots, multi-tenant SaaS architecture, and custom AI integrations engineered with privacy guardrails.",
      href: "/solutions/ai-saas",
      cta: "Explore AI & SaaS",
    },
    {
      icon: BarChart3,
      badge: "BI & Predictive Insights",
      title: "Data Analytics & Business Intelligence",
      desc: "Interactive executive dashboards, automated reporting pipelines, ETL integration, and KPI monitoring—previewed with clearly marked demo data.",
      href: "/solutions/data-analytics",
      cta: "Explore Data Analytics",
    },
    {
      icon: Smartphone,
      badge: "Web, Mobile & APIs",
      title: "Web & Mobile App Development",
      desc: "End-to-end engineering for business portals, e-commerce platforms, Android/iOS apps, custom dashboards, and resilient integrations.",
      href: "/services/web-mobile-development",
      cta: "Explore Web & Mobile",
    },
  ];

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Solutions" }]} />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">Solution Accelerators</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Intelligent Solutions Built Around Business Outcomes
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Focused engineering platforms combining AI automation, modern SaaS architecture,
              analytics clarity, and scalable web & mobile delivery.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 space-y-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.href}
                className="flex flex-col rounded-2xl border border-[#E5EAF0] bg-white p-8 shadow-[0_1px_2px_rgba(18,54,83,0.04)]"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F8FA] border border-[#E5EAF0] text-[#1597A8]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <Badge variant="neutral">{p.badge}</Badge>
                </div>
                <h2 className="text-2xl font-bold text-[#123653]">{p.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#52606F] flex-1">{p.desc}</p>
                <Button asChild className="mt-6 w-fit">
                  <Link href={p.href}>
                    {p.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            );
          })}
        </div>

        {/* Future Product Branding Architecture (planned divisions only) */}
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <div className="rounded-3xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <Badge variant="neutral" className="mb-2 bg-white">
                  Future Product Branding Architecture
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123653]">
                  Planned Divisions Under {COMPANY_CONFIG.brandName}
                </h2>
                <p className="mt-2 text-sm text-[#52606F]">
                  Conceptual product-line architecture prepared for future expansion by{" "}
                  {COMPANY_CONFIG.companyName}. These divisions are planned concepts only and are
                  not yet launched as standalone products.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {COMPANY_CONFIG.plannedProductDivisions.map((div) => (
                <div
                  key={div.name}
                  className="rounded-2xl border border-[#E5EAF0] bg-white p-5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#123653]">{div.name}</span>
                  </div>
                  <Badge variant="neutral" className="w-fit text-[10px]">
                    {div.status} · Not Launched
                  </Badge>
                  <p className="text-xs leading-relaxed text-[#52606F] mt-1">{div.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
