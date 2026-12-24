import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { CareerApplyForm } from "@/components/forms/career-apply-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getJobBySlug } from "@/lib/data";
import { humanizeEnum } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return { title: "Role Not Found" };
  return { title: job.title, description: job.description };
}

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-12">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Careers", href: "/careers" },
              { label: job.title },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="teal">{job.department}</Badge>
            <Badge variant="neutral">{humanizeEnum(job.employmentType)}</Badge>
            {job.isDemo && <Badge variant="warning">Sample Listing</Badge>}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123653]">{job.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-[#52606F]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
              {job.experience} experience
            </span>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-8">
            <div>
              <h2 className="text-xl font-bold text-[#123653] mb-3">Role Description</h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#172D42]">{job.description}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#123653] mb-3">Key Responsibilities</h2>
              <ul className="space-y-2.5 text-sm text-[#172D42]">
                {job.responsibilities.map((r) => (
                  <li key={r} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[#1597A8]" aria-hidden="true" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#123653] mb-3">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => (
                  <Badge key={skill} variant="default">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/careers">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                All Open Positions
              </Link>
            </Button>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#123653]">Apply for this Position</h2>
              <p className="text-xs text-[#52606F] mt-1 mb-5">
                All uploaded resumes are validated and stored securely outside public directories.
              </p>
              <CareerApplyForm jobId={job.id} jobTitle={job.title} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
