import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Download,
  ExternalLink,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Bell,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTenderBySlug } from "@/lib/data";
import {
  daysUntil,
  formatBytes,
  formatDate,
  humanizeEnum,
  safeExternalUrl,
} from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tender = await getTenderBySlug(slug);
  if (!tender) return { title: "Tender Not Found" };
  return { title: tender.title, description: tender.summary };
}

export default async function TenderDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tender = await getTenderBySlug(slug);
  if (!tender) notFound();

  const safeOfficial = safeExternalUrl(tender.officialUrl);
  const remainingDays = daysUntil(tender.closingDate);

  return (
    <div className="bg-white">
      <section className="border-b border-[#E5EAF0] bg-[#F5F8FA] py-12">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
          <Breadcrumbs
            items={[
              { label: "Government Tenders", href: "/tenders" },
              { label: tender.referenceNumber },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge
              variant={
                tender.status === "OPEN"
                  ? "success"
                  : tender.status === "CLOSING_SOON"
                    ? "warning"
                    : "neutral"
              }
            >
              {humanizeEnum(tender.status)}
            </Badge>
            {tender.isVerified ? (
              <Badge variant="teal">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Admin Verified
              </Badge>
            ) : (
              <Badge variant="warning">
                {tender.isDemo ? "DEMO / SAMPLE RECORD" : "Pending Verification"}
              </Badge>
            )}
            <span className="font-mono text-xs font-semibold text-[#52606F]">
              Ref: {tender.referenceNumber}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123653] leading-tight">
            {tender.title}
          </h1>
          <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#52606F]">
            <Building2 className="h-4 w-4 text-[#1597A8]" aria-hidden="true" />
            {tender.department}
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <p>
                <strong>Disclaimer:</strong> Always verify tender documents, eligibility criteria,
                EMD details, and corrigenda strictly on the official issuing government portal.
                Noryvanta Global Private Limited (NORYVANTA) is not an official government tender authority.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#123653] mb-3">Summary & Scope</h2>
              <p className="text-base leading-relaxed text-[#172D42]">{tender.summary}</p>
              <p className="mt-4 text-sm leading-relaxed text-[#52606F] whitespace-pre-line">
                {tender.description}
              </p>
            </div>

            {tender.eligibility && (
              <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6">
                <h2 className="text-lg font-bold text-[#123653] mb-2">Eligibility Notes</h2>
                <p className="text-sm leading-relaxed text-[#172D42]">{tender.eligibility}</p>
              </div>
            )}

            {/* Attached Documents */}
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
              <h2 className="text-lg font-bold text-[#123653] mb-3">Tender Documents</h2>
              {tender.documents && tender.documents.length > 0 ? (
                <ul className="space-y-2.5">
                  {tender.documents.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] px-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#123653] truncate">{doc.title}</p>
                        <p className="text-xs text-[#52606F]">
                          {doc.originalName} · {formatBytes(doc.sizeBytes)}
                        </p>
                      </div>
                      <Button asChild size="sm" variant="outline">
                        <a href={`/api/files/${doc.fileId}`}>
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Download
                        </a>
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#52606F]">
                  No supplementary PDFs attached locally. Retrieve official tender documents from
                  the source portal link.
                </p>
              )}
            </div>

            {/* Updates / Corrigenda */}
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
              <h2 className="text-lg font-bold text-[#123653] mb-3 flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#1597A8]" aria-hidden="true" />
                Updates & Notifications
              </h2>
              {tender.updates && tender.updates.length > 0 ? (
                <ul className="space-y-3">
                  {tender.updates.map((upd) => (
                    <li key={upd.id} className="border-l-2 border-[#1597A8] pl-4">
                      <p className="text-xs font-semibold text-[#52606F]">
                        {formatDate(upd.createdAt)}
                      </p>
                      <p className="text-sm font-bold text-[#123653]">{upd.title}</p>
                      <p className="text-sm text-[#52606F] mt-0.5">{upd.note}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#52606F]">
                  No local corrigenda posted. Check the official portal regularly for any updates.
                </p>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 space-y-4 sticky top-28">
              <h2 className="text-base font-bold text-[#123653]">Key Tender Details</h2>
              <dl className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 mt-0.5 text-[#0E7886] shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#52606F]">Location</dt>
                    <dd className="font-semibold text-[#123653]">
                      {tender.location} ({tender.state})
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Tag className="h-4 w-4 mt-0.5 text-[#0E7886] shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#52606F]">Category</dt>
                    <dd className="font-semibold text-[#123653]">{tender.category}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="h-4 w-4 mt-0.5 text-[#0E7886] shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#52606F]">Published Date</dt>
                    <dd className="font-semibold text-[#123653]">
                      {formatDate(tender.publishedDate)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="h-4 w-4 mt-0.5 text-[#0E7886] shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#52606F]">Closing Date</dt>
                    <dd className="font-bold text-[#123653]">
                      {formatDate(tender.closingDate)}
                      {remainingDays > 0 && tender.status !== "CLOSED" && (
                        <span className="ml-2 text-xs font-medium text-[#0E7886]">
                          ({remainingDays}d left)
                        </span>
                      )}
                    </dd>
                  </div>
                </div>
                {tender.estimatedValue && (
                  <div className="border-t border-[#E5EAF0] pt-3">
                    <dt className="text-xs text-[#52606F]">Estimated Value</dt>
                    <dd className="font-semibold text-[#123653]">{tender.estimatedValue}</dd>
                  </div>
                )}
              </dl>

              <div className="space-y-2.5 pt-2">
                {safeOfficial && (
                  <Button asChild className="w-full">
                    <a href={safeOfficial} target="_blank" rel="noopener noreferrer">
                      Open Official Portal
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </Button>
                )}
                <Button asChild variant="outline" className="w-full">
                  <Link href="/tenders">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to Tender List
                  </Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
