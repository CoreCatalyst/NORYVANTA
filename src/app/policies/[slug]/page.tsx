import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { SafeMarkdown } from "@/components/shared/safe-markdown";
import { Badge } from "@/components/ui/badge";
import { getPublishedPolicies } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policies = await getPublishedPolicies();
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) return { title: "Policy Not Found" };
  return { title: policy.title, description: policy.summary };
}

export default async function PolicyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policies = await getPublishedPolicies();
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) notFound();

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Terms & Policies", href: "/policies" },
              { label: policy.title },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="warning">
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              {policy.lastReviewed}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">{policy.title}</h1>
          <p className="mt-2 text-base text-[#52606F] max-w-2xl">{policy.summary}</p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="lg:col-span-3">
            <nav aria-label="Policy list" className="sticky top-28 space-y-1">
              {policies.map((p) => (
                <Link
                  key={p.slug}
                  href={`/policies/${p.slug}`}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    p.slug === policy.slug
                      ? "bg-[#123653] text-white font-semibold"
                      : "text-[#52606F] hover:bg-[#F5F8FA] hover:text-[#123653]"
                  }`}
                >
                  {p.title}
                </Link>
              ))}
            </nav>
          </aside>

          <article className="lg:col-span-9 rounded-2xl border border-[#E5EAF0] bg-white p-6 sm:p-10">
            <SafeMarkdown content={policy.content} />
          </article>
        </div>
      </section>
    </div>
  );
}
