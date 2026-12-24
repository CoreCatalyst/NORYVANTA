import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, Clock, MapPin, ShieldAlert } from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getActiveJobs } from "@/lib/data";
import { humanizeEnum } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Explore open roles across software engineering, AI & automation, UI/UX design, and cloud infrastructure at NORYVANTA (Noryvanta Global Private Limited).",
};

export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const jobs = await getActiveJobs();
  const hasDemo = jobs.some((j) => j.isDemo);

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Careers" }]} />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">Careers at Noryvanta</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Build thoughtful software with high engineering standards.
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Explore current openings managed through our recruitment portal. Submit your profile
              and resume securely online.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-6">
          {hasDemo && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <p>
                <strong>Sample Openings Notice:</strong> Listings marked <span className="font-bold">Sample</span> are
                template roles demonstrating the career portal workflow. Administrators can publish,
                edit, or close live openings inside the Admin Console.
              </p>
            </div>
          )}

          {jobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F5F8FA] p-12 text-center">
              <p className="text-base font-bold text-[#123653]">No active openings right now</p>
              <p className="text-sm text-[#52606F] mt-1">
                Send a general introduction via our Contact page.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div
                  key={job.slug}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 transition-all hover:border-[#1597A8]/45 hover:shadow-[0_12px_28px_-14px_rgba(18,54,83,0.12)]"
                >
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="teal">{job.department}</Badge>
                      <Badge variant="neutral">{humanizeEnum(job.employmentType)}</Badge>
                      {job.isDemo && <Badge variant="warning">Sample</Badge>}
                    </div>
                    <h2 className="text-xl font-bold text-[#123653]">
                      <Link href={`/careers/${job.slug}`} className="hover:text-[#0E7886]">
                        {job.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-[#52606F] leading-relaxed">{job.description}</p>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-[#52606F]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                        {job.experience}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                        {job.requiredSkills.slice(0, 4).join(" · ")}
                      </span>
                    </div>
                  </div>
                  <Button asChild className="shrink-0 w-fit">
                    <Link href={`/careers/${job.slug}`}>
                      Apply Now
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
