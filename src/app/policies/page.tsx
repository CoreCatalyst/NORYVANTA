import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldAlert, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { getPublishedPolicies } from "@/lib/data";

export const metadata: Metadata = {
  title: "Terms & Policies",
  description:
    "Terms & Conditions, Privacy Policy, Cookie Policy, Refund & Cancellation, Intellectual Property, Disclaimer, Data Protection, and Website Usage policies.",
};

export const dynamic = "force-dynamic";

export default async function PoliciesIndexPage() {
  const policies = await getPublishedPolicies();

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Terms & Policies" }]} />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">Governance & Legal</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Terms & Policies
            </h1>
            <p className="text-base text-[#52606F]">
              Editable corporate policy templates covering usage, privacy, cookies, intellectual
              property, refunds, disclaimers, and data protection.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-6">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p>
              <strong>Legal Review Notice:</strong> These policy documents are editable templates
              designed to be customized through the Admin Dashboard and reviewed by qualified legal
              counsel prior to commercial launch. They are not represented as legally reviewed advice.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {policies.map((pol) => (
              <Link
                key={pol.slug}
                href={`/policies/${pol.slug}`}
                className="group flex flex-col rounded-2xl border border-[#E5EAF0] bg-white p-6 transition-all hover:border-[#1597A8]/45 hover:shadow-[0_12px_28px_-14px_rgba(18,54,83,0.12)]"
              >
                <ShieldCheck className="h-5 w-5 text-[#1597A8] mb-3" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#123653] group-hover:text-[#0E7886]">
                  {pol.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#52606F] flex-1">{pol.summary}</p>
                <div className="mt-4 flex items-center justify-between text-[11px] pt-3 border-t border-[#E5EAF0]">
                  <span className="text-[#52606F]">{pol.lastReviewed}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
