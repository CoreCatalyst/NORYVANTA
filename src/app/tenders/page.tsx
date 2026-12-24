import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { TenderExplorer } from "@/components/tenders/tender-explorer";
import { InquiryForm } from "@/components/forms/inquiry-form";
import { Badge } from "@/components/ui/badge";
import { getPublishedTenders } from "@/lib/data";

export const metadata: Metadata = {
  title: "Government Tender Opportunities",
  description:
    "Search and filter public-sector IT tender opportunities by state, department, category, status, and closing date, with direct links to official government portals.",
};

export const dynamic = "force-dynamic";

export default async function TendersPage() {
  const { tenders } = await getPublishedTenders();

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Government Tenders" }]} />
          <div className="max-w-3xl space-y-3">
            <Badge variant="teal">Tender Portal</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              Government Tender Opportunities
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Curated public-sector software, AI, web, mobile, cloud, and analytics procurement
              notices—always linked directly to official issuing government portals.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-16">
          <TenderExplorer tenders={tenders} compact={false} showPortalDirectory />

          {/* Tender collaboration / notification inquiry */}
          <div className="rounded-3xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 sm:p-10">
            <div className="max-w-2xl mb-6">
              <Badge variant="default" className="mb-2 bg-white">Tender Updates & Collaboration</Badge>
              <h2 className="text-2xl font-extrabold text-[#123653]">
                Request Tender Alerts or Technical Bid Collaboration
              </h2>
              <p className="text-sm text-[#52606F] mt-1">
                Interested in collaborating on a public-sector technology bid or receiving curated
                tender updates? Reach out below.
              </p>
            </div>
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 sm:p-8">
              <InquiryForm
                defaultType="TENDER_ALERT"
                defaultSubject="Tender Update / Bid Collaboration Request"
                sourcePath="/tenders"
                submitLabel="Submit Request"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
