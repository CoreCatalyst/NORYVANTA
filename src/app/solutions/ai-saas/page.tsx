import type { Metadata } from "next";
import {
  Bot,
  BrainCircuit,
  Cloud,
  Cpu,
  Layers,
  Workflow,
  ShieldCheck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "AI & SaaS Solutions",
  description:
    "AI-powered applications, workflow automation, intelligent business systems, SaaS product engineering, cloud platforms, and custom AI integrations.",
};

const AI_SAAS_OFFERINGS = [
  {
    icon: BrainCircuit,
    title: "AI-Powered Applications",
    desc: "Enterprise knowledge assistants, semantic search, document extraction, and smart summarization with source attribution.",
  },
  {
    icon: Workflow,
    title: "Workflow Automation",
    desc: "Eliminate repetitive handoffs with orchestrated approvals, webhook triggers, scheduled tasks, and audit logging.",
  },
  {
    icon: Bot,
    title: "Intelligent Business Systems",
    desc: "Custom triage queues, decision-support dashboards, and human-in-the-loop operational copilots.",
  },
  {
    icon: Layers,
    title: "SaaS Product Development",
    desc: "Multi-tenant platforms built with clean tenant boundaries, role-based access, onboarding flows, and API extensibility.",
  },
  {
    icon: Cloud,
    title: "Cloud-Based Solutions",
    desc: "Containerized, monitored deployments designed for resilience, backups, and predictable scaling.",
  },
  {
    icon: Cpu,
    title: "Custom AI Integrations",
    desc: "Connect existing CRMs, ERPs, support desks, or internal databases to modern LLM/ML APIs with privacy guardrails.",
  },
];

export default function AiSaasPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Solutions", href: "/solutions" },
              { label: "AI & SaaS Solutions" },
            ]}
          />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">AI & Product Engineering</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              AI & SaaS Solutions
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Practical artificial intelligence, workflow automation, and multi-tenant SaaS
              products engineered for real operational reliability and data privacy.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {AI_SAAS_OFFERINGS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1597A8]/10 text-[#0E7886] mb-4">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="text-lg font-bold text-[#123653]">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#52606F]">{item.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Governance note */}
          <div className="flex items-start gap-4 rounded-2xl border border-[#1597A8]/25 bg-[#F5F8FA] p-6">
            <ShieldCheck className="h-6 w-6 text-[#0E7886] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-[#123653]">
                Responsible AI & Data Boundary Commitment
              </h2>
              <p className="mt-1 text-sm text-[#52606F] leading-relaxed">
                Every AI integration we build incorporates explicit access checks, human review
                workflows for sensitive actions, evaluation benchmarks, and transparent vendor data
                handling—never blind automation over confidential business records.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123653] mb-2">
              Start Your AI or SaaS Initiative
            </h2>
            <p className="text-sm text-[#52606F] mb-6 max-w-2xl">
              Share your automation opportunity, SaaS concept, or integration architecture goals.
            </p>
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 sm:p-8">
              <InquiryForm
                defaultType="AI_SAAS"
                showProjectFields
                defaultService="AI & Machine Learning Solutions"
                defaultSubject="AI / SaaS Development Inquiry"
                sourcePath="/solutions/ai-saas"
                submitLabel="Discuss AI & SaaS Scope"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
