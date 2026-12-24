import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { DynamicIcon } from "@/components/shared/dynamic-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPublishedServices } from "@/lib/data";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore NORYVANTA's ten core IT services (operated by Noryvanta Global Private Limited) including web & mobile apps, custom software, AI/ML, SaaS, data analytics, cloud, APIs, UI/UX, and consulting.",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const services = await getPublishedServices();

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Services" }]} />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <Badge variant="teal">Core Capabilities</Badge>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
                Software & Technology Services
              </h1>
              <p className="text-base sm:text-lg text-[#52606F]">
                From bespoke enterprise applications to AI integrations, cloud architecture, and
                data analytics—engineered with security and clarity.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/services/web-mobile-development">
                Web & Mobile Hub
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service.slug}
                className="flex flex-col rounded-[14px] border border-[#E5EAF0] bg-white p-6 shadow-[0_1px_2px_rgba(18,54,83,0.03)] transition-all hover:border-[#1597A8]/45 hover:shadow-[0_14px_28px_-14px_rgba(18,54,83,0.12)]"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F8FA] border border-[#E5EAF0] text-[#1597A8]">
                    <DynamicIcon name={service.iconName} className="h-5 w-5" />
                  </span>
                  <Badge variant="neutral">{service.category}</Badge>
                </div>
                <h2 className="text-xl font-bold text-[#123653]">{service.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#52606F]">
                  {service.shortDescription}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#172D42] flex-1">
                  {service.capabilities.slice(0, 3).map((cap) => (
                    <li key={cap} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1597A8] shrink-0" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/services/${service.slug}`}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7886] hover:text-[#123653]"
                >
                  Learn More
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
