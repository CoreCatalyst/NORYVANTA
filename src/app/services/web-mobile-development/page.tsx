import type { Metadata } from "next";
import {
  Building2,
  Globe,
  Layers,
  LayoutDashboard,
  PlugZap,
  ShoppingCart,
  Smartphone,
  TabletSmartphone,
  Workflow,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Web & Mobile App Development",
  description:
    "Business websites, e-commerce platforms, SaaS applications, enterprise systems, Android & iOS apps, custom dashboards, and API integrations.",
};

const OFFERINGS = [
  { icon: Globe, title: "Business Websites", desc: "Fast, accessible, SEO-ready corporate sites built for credibility and lead conversion." },
  { icon: ShoppingCart, title: "E-Commerce Platforms", desc: "Modern storefronts, catalog management, checkout integrations, and order workflows." },
  { icon: Layers, title: "SaaS Applications", desc: "Multi-tenant web apps with RBAC, onboarding flows, analytics, and API extensibility." },
  { icon: Building2, title: "Enterprise Applications", desc: "Internal portals, approval engines, audit trails, and role-governed workspaces." },
  { icon: Smartphone, title: "Android Applications", desc: "Reliable Android apps designed for field operations, logistics, and consumer workflows." },
  { icon: TabletSmartphone, title: "iOS Applications", desc: "Polished iOS experiences prioritizing smooth navigation, security, and offline sync." },
  { icon: LayoutDashboard, title: "Custom Dashboards", desc: "Interactive reporting consoles turning relational and API data into clear KPIs." },
  { icon: PlugZap, title: "API Development", desc: "Versioned REST APIs, webhook handlers, schema validation, and OpenAPI specs." },
  { icon: Workflow, title: "Third-Party Integrations", desc: "Payment gateways, CRMs, ERPs, messaging APIs, and government portal connectors." },
];

export default function WebMobilePage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Services", href: "/services" },
              { label: "Web & Mobile App Development" },
            ]}
          />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">Engineering Practice</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Web & Mobile App Development
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Full-lifecycle engineering for high-performance web applications, Android & iOS
              experiences, custom dashboards, and resilient API integrations.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {OFFERINGS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F8FA] border border-[#E5EAF0] text-[#1597A8] mb-4">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-lg font-bold text-[#123653]">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#52606F]">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 sm:p-10">
            <div className="max-w-2xl mb-6">
              <Badge variant="sky" className="mb-2">Project Inquiry</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123653]">
                Describe your web or mobile application requirements.
              </h2>
              <p className="mt-2 text-sm text-[#52606F]">
                Share scope, platform preferences, timeline, and optional briefs. Our team reviews
                every submission securely.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 sm:p-8">
              <InquiryForm
                defaultType="WEB_MOBILE"
                showProjectFields
                defaultService="Web Development"
                defaultSubject="Web / Mobile App Project Inquiry"
                sourcePath="/services/web-mobile-development"
                submitLabel="Submit App Inquiry"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
