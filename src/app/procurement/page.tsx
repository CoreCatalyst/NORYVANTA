import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert, Building2, Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { COMPANY_CONFIG } from "@/lib/company-config";

export const metadata: Metadata = {
  title: "Vendor Procurement & RFPs",
  description: `Private procurement notices and Requests for Proposal issued directly by ${COMPANY_CONFIG.companyName} (${COMPANY_CONFIG.brandName}).`,
};

export const dynamic = "force-dynamic";

export default async function ProcurementPage() {
  let notices: {
    id: string;
    referenceCode: string;
    title: string;
    category: string;
    summary: string;
    budgetRange: string | null;
    closingDate: Date | null;
    status: string;
  }[] = [];

  if (process.env.DATABASE_URL) {
    try {
      notices = await prisma.procurementNotice.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          referenceCode: true,
          title: true,
          category: true,
          summary: true,
          budgetRange: true,
          closingDate: true,
          status: true,
        },
      });
    } catch {
      notices = [];
    }
  }

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
          <Breadcrumbs items={[{ label: "Private Procurement / RFPs" }]} />
          <div className="max-w-3xl space-y-3">
            <Badge variant="default" className="bg-white">Private Company Procurement</Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#123653]">
              {COMPANY_CONFIG.brandName} RFPs & Supplier Notices
            </h1>
            <p className="text-base sm:text-lg text-[#52606F]">
              Requests for Proposal issued privately by {COMPANY_CONFIG.companyName} for vendor
              and supplier collaboration.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 space-y-6">
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-4 text-xs text-[#172D42]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7886]" aria-hidden="true" />
            <p>
              <strong>Important Distinction:</strong> Notices published on this page are{" "}
              <strong>private commercial RFPs</strong> issued by {COMPANY_CONFIG.companyName} — they
              are <strong>not</strong> government tenders. For public-sector opportunities, visit{" "}
              <Link href="/tenders" className="font-semibold text-[#0E7886] underline underline-offset-2">
                Government Tenders
              </Link>
              .
            </p>
          </div>

          {notices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F5F8FA] p-12 text-center">
              <Building2 className="mx-auto h-7 w-7 text-[#1597A8] mb-3" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#123653]">
                No open private procurement notices at this time
              </h2>
              <p className="mt-1 text-sm text-[#52606F]">
                Suppliers may send general capability introductions to{" "}
                <a href={COMPANY_CONFIG.emailHref} className="font-semibold text-[#0E7886] hover:underline">
                  {COMPANY_CONFIG.email}
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {notices.map((n) => (
                <article key={n.id} className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0E7886]">{n.referenceCode}</span>
                    <Badge variant={n.status === "OPEN" ? "success" : "neutral"}>{n.status}</Badge>
                  </div>
                  <h2 className="text-xl font-bold text-[#123653]">{n.title}</h2>
                  <p className="text-sm text-[#52606F]">{n.summary}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#52606F] pt-2 border-t border-[#E5EAF0]">
                    <span>Category: <strong>{n.category}</strong></span>
                    {n.budgetRange && <span>Budget: <strong>{n.budgetRange}</strong></span>}
                    {n.closingDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        Closes {formatDate(n.closingDate)}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
