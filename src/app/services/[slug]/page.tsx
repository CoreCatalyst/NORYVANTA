import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ArrowRight, FileText } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { DynamicIcon } from "@/components/shared/dynamic-icon";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPublishedServices, getServiceBySlug } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.title,
    description: service.shortDescription,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, allServices] = await Promise.all([
    getServiceBySlug(slug),
    getPublishedServices(),
  ]);
  if (!service) notFound();

  const related = allServices.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Services", href: "/services" },
              { label: service.title },
            ]}
          />
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white border border-[#E5EAF0] text-[#1597A8] shadow-sm">
              <DynamicIcon name={service.iconName} className="h-8 w-8" />
            </span>
            <div className="space-y-2 max-w-3xl">
              <Badge variant="teal">{service.category}</Badge>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#123653]">
                {service.title}
              </h1>
              <p className="text-base sm:text-lg text-[#52606F]">{service.shortDescription}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-10">
            <div>
              <h2 className="text-2xl font-bold text-[#123653] mb-3">Overview</h2>
              <p className="text-base leading-relaxed text-[#172D42]">{service.fullDescription}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6">
                <h2 className="text-lg font-bold text-[#123653] mb-4">Key Capabilities</h2>
                <ul className="space-y-2.5 text-sm text-[#172D42]">
                  {service.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#1597A8]" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
                <h2 className="text-lg font-bold text-[#123653] mb-4">Typical Deliverables</h2>
                <ul className="space-y-2.5 text-sm text-[#172D42]">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <FileText className="h-4 w-4 mt-0.5 shrink-0 text-[#0E7886]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#123653] mb-4">Related Services</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/services/${rel.slug}`}
                    className="rounded-xl border border-[#E5EAF0] bg-white p-4 transition-colors hover:border-[#1597A8]"
                  >
                    <DynamicIcon name={rel.iconName} className="h-5 w-5 text-[#1597A8] mb-2" />
                    <p className="text-sm font-bold text-[#123653]">{rel.title}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0E7886]">
                      Explore <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 sticky top-28">
              <h2 className="text-xl font-bold text-[#123653]">
                Discuss {service.title}
              </h2>
              <p className="text-xs text-[#52606F] mt-1 mb-5">
                Share your goals and our team will follow up with next steps.
              </p>
              <InquiryForm
                defaultType="PROJECT_QUOTE"
                defaultService={service.title}
                defaultSubject={`Inquiry: ${service.title}`}
                sourcePath={`/services/${service.slug}`}
                submitLabel="Request Proposal"
              />
              <div className="mt-4 pt-4 border-t border-[#E5EAF0] flex items-center justify-between text-xs">
                <span className="text-[#52606F]">Need full project scoping?</span>
                <Button asChild variant="link" size="sm">
                  <Link href="/quote">Open Full Quote Form</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
