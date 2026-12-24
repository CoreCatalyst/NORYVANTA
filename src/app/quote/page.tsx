import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Get a Quote — Start Your Project",
  description:
    "Submit your project scope, business type, budget range, timeline, and brief attachments to request a structured proposal from NORYVANTA (Noryvanta Global Private Limited).",
};

export default function QuotePage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Get a Quote" }]} />
          <div className="max-w-2xl space-y-3">
            <Badge variant="teal">Project Inquiry System</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Start Your Project
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Share your requirements, estimated budget, and target timeline. Every inquiry is
              tracked through our internal proposal pipeline.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 sm:p-10 shadow-[0_1px_2px_rgba(18,54,83,0.04)]">
            <InquiryForm
              defaultType="PROJECT_QUOTE"
              showProjectFields
              defaultSubject="New Project Quote Request"
              sourcePath="/quote"
              submitLabel="Submit Project Request"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
