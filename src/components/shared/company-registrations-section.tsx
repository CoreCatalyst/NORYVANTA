import {
  AlertTriangle,
  Building2,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  Info,
  Landmark,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { COMPANY_CONFIG } from "@/lib/company-config";

export function CompanyRegistrationsSection() {
  const { mca, gst } = COMPANY_CONFIG.registrationDocs;

  return (
    <section
      id="registrations"
      aria-labelledby="registrations-heading"
      className="scroll-mt-24 rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E7886]">
            Statutory Disclosures &amp; Transparency
          </p>
          <h2
            id="registrations-heading"
            className="text-2xl font-extrabold text-[#123653]"
          >
            Company Registrations &amp; Verification
          </h2>
          <p className="text-sm text-[#52606F] max-w-2xl">
            Official incorporation and tax registration filings for{" "}
            <strong className="text-[#123653]">{COMPANY_CONFIG.companyName}</strong>{" "}
            ({COMPANY_CONFIG.brandName}). Privacy-reviewed public copies are provided below alongside direct links to government verification portals.
          </p>
        </div>
        <Badge variant="warning" className="w-fit">
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          Independent Portal Verification Required
        </Badge>
      </div>

      {/* Two Registration Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: MCA Certificate of Incorporation */}
        <article className="flex flex-col rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-[0_6px_20px_-14px_rgba(18,54,83,0.18)]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#123653]/6 text-[#123653]">
                <Landmark className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0E7886]">
                  {mca.authority}
                </p>
                <h3 className="text-lg font-bold text-[#123653] leading-snug">
                  {mca.title}
                </h3>
              </div>
            </div>
            <Badge variant="warning" className="shrink-0 text-[10px]">
              Pending MCA Check
            </Badge>
          </div>

          <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3 sm:col-span-2">
              <dt className="text-[11px] font-semibold text-[#52606F]">Legal Company Name</dt>
              <dd className="mt-0.5 font-bold text-[#123653]">{COMPANY_CONFIG.companyName}</dd>
            </div>
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3">
              <dt className="text-[11px] font-semibold text-[#52606F]">
                CIN (as printed on COI)
              </dt>
              <dd className="mt-0.5 font-mono text-xs sm:text-[13px] font-bold text-[#123653] break-all">
                {COMPANY_CONFIG.cin}
              </dd>
            </div>
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3">
              <dt className="text-[11px] font-semibold text-[#52606F]">Incorporation Date</dt>
              <dd className="mt-0.5 font-semibold text-[#172D42]">
                {COMPANY_CONFIG.incorporationDate}
              </dd>
            </div>
          </dl>

          {COMPANY_CONFIG.cinStateCodeDiscrepancy && (
            <div
              role="note"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold">CIN State-Code Verification Notice</p>
                <p className="mt-0.5 text-amber-900">
                  The supplied Certificate of Incorporation prints state code{" "}
                  <strong className="font-mono">&ldquo;ME&rdquo;</strong> in{" "}
                  <code className="font-mono font-semibold">{COMPANY_CONFIG.cin}</code>, whereas the
                  GST Registration Certificate lists <strong>Maharashtra</strong> (state code{" "}
                  <strong>27</strong>). This CIN has been reproduced verbatim and must be checked
                  against MCA Company Master Data before relying on it as verified.
                </p>
              </div>
            </div>
          )}

          <p className="mt-4 text-[11px] leading-relaxed text-[#52606F]">
            {mca.privacyNote} PDF previews may display &ldquo;Signature Not Verified&rdquo; unless
            validated with trusted government root certificates.
          </p>

          <div className="mt-auto pt-5 flex flex-wrap gap-2.5">
            <Button asChild size="sm">
              <a href={mca.publicUrl} target="_blank" rel="noopener noreferrer">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                View Certificate
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={mca.publicUrl} download={mca.downloadName}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download Certificate
              </a>
            </Button>
            <Button asChild size="sm" variant="secondary">
              <a href={mca.verifyUrl} target="_blank" rel="noopener noreferrer">
                {mca.verifyLabel}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </article>

        {/* Card 2: GST Registration Certificate */}
        <article className="flex flex-col rounded-2xl border border-[#E5EAF0] bg-white p-6 shadow-[0_6px_20px_-14px_rgba(18,54,83,0.18)]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0E7886]/10 text-[#0E7886]">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0E7886]">
                  {gst.authority}
                </p>
                <h3 className="text-lg font-bold text-[#123653] leading-snug">
                  {gst.title}
                </h3>
              </div>
            </div>
            <Badge variant="neutral" className="shrink-0 text-[10px]">
              Pending Portal Check
            </Badge>
          </div>

          <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3 sm:col-span-2">
              <dt className="text-[11px] font-semibold text-[#52606F]">Legal Company Name</dt>
              <dd className="mt-0.5 font-bold text-[#123653]">{COMPANY_CONFIG.companyName}</dd>
            </div>
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3">
              <dt className="text-[11px] font-semibold text-[#52606F]">GSTIN</dt>
              <dd className="mt-0.5 font-mono text-xs sm:text-[13px] font-bold text-[#123653] break-all">
                {COMPANY_CONFIG.gstin}
              </dd>
            </div>
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3">
              <dt className="text-[11px] font-semibold text-[#52606F]">GST Registration Date</dt>
              <dd className="mt-0.5 font-semibold text-[#172D42]">
                {COMPANY_CONFIG.gstRegistrationDate}
              </dd>
            </div>
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3">
              <dt className="text-[11px] font-semibold text-[#52606F]">Registration Type</dt>
              <dd className="mt-0.5 font-semibold text-[#172D42]">Regular (Form GST REG-06)</dd>
            </div>
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3">
              <dt className="text-[11px] font-semibold text-[#52606F]">State / Jurisdiction</dt>
              <dd className="mt-0.5 font-semibold text-[#172D42]">Maharashtra (Nagpur)</dd>
            </div>
          </dl>

          <p className="mt-4 text-[11px] leading-relaxed text-[#52606F]">
            {gst.privacyNote} PDF previews may display &ldquo;Signature Not Verified&rdquo; unless
            validated with trusted government root certificates.
          </p>

          <div className="mt-auto pt-5 flex flex-wrap gap-2.5">
            <Button asChild size="sm">
              <a href={gst.publicUrl} target="_blank" rel="noopener noreferrer">
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                View Certificate
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={gst.publicUrl} download={gst.downloadName}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download Certificate
              </a>
            </Button>
            <Button asChild size="sm" variant="secondary">
              <a href={gst.verifyUrl} target="_blank" rel="noopener noreferrer">
                {gst.verifyLabel}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </article>
      </div>

      {/* Independent Verification Note */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#E5EAF0] bg-white p-4 text-xs leading-relaxed text-[#52606F]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7886]" aria-hidden="true" />
        <p>
          <strong className="text-[#123653]">Independent Verification:</strong> Visitors,
          enterprise clients, and procurement teams can independently verify company registration
          details and current status directly on the official{" "}
          <a
            href={mca.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0E7886] hover:underline"
          >
            Ministry of Corporate Affairs (MCA)
          </a>{" "}
          and{" "}
          <a
            href={gst.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#0E7886] hover:underline"
          >
            GST Search Taxpayer
          </a>{" "}
          portals. Publishing certificate PDFs does not constitute live automated government
          verification—the links above direct you straight to the official portals.
        </p>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-[#52606F]">
        <FileCheck2 className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
        <span>
          Separate sensitive identifiers (such as PAN, TAN, and director photographs) are not
          published on this website. Unredacted originals are retained securely for authorized
          administrative use only.
        </span>
      </div>
    </section>
  );
}
