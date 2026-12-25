"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FolderLock,
  Gavel,
  Loader2,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LogoutButton } from "@/components/shared/logout-button";
import { OFFICIAL_GOVERNMENT_PORTALS } from "@/lib/default-data";
import {
  TENDER_PIPELINE_STAGES,
  VAULT_DOC_CATEGORIES,
} from "@/lib/tender-engine";
import { formatBytes, formatDate, humanizeEnum, safeExternalUrl } from "@/lib/utils";
import type { AppPermission } from "@/lib/permissions";

export interface TenderOpsTender {
  id: string;
  slug: string;
  title: string;
  department: string;
  referenceNumber: string;
  state: string;
  city: string | null;
  category: string;
  officialUrl: string;
  estimatedValue: string | null;
  estimatedValueNumeric: number | null;
  tenderFee: string | null;
  emdAmount: number | null;
  emdStatus: string | null;
  closingDate: string;
  preBidDate: string | null;
  techBidDeadline: string | null;
  finBidDeadline: string | null;
  pipelineStage: string;
  eligibilityStatus: string;
  eligibilityNotes: string | null;
  bidDecision: string | null;
  decisionScore: number | null;
  submissionPortal: string | null;
  submissionRef: string | null;
  submittedAt: string | null;
  bidValueNumeric: number | null;
  awardedValueNumeric: number | null;
  isVerified: boolean;
  isDemo: boolean;
  evaluations: {
    id: string;
    weightedScore: number;
    recommendation: string;
    rationale: string;
    managementStatus: string;
    evaluatorEmail: string;
    approvedByEmail: string | null;
    createdAt: string;
  }[];
  checklistItems: {
    id: string;
    section: string;
    label: string;
    templateType: string | null;
    completed: boolean;
    notes: string | null;
  }[];
}

export interface TenderOpsBootstrap {
  user: { id: string; email: string; name: string; role: string; permissions: AppPermission[] };
  profile: {
    isIncorporated: boolean;
    incorporationDate: string | null;
    companyAgeYears: number | null;
    annualTurnoverInr: number | null;
    netWorthInr: number | null;
    yearsExperience: number | null;
    similarWorksCount: number | null;
    hasGst: boolean;
    hasPan: boolean;
    hasUdyam: boolean;
    hasDpiit: boolean;
    certifications: string[];
    operatingStates: string[];
    profileVerified: boolean;
    verificationNotes: string | null;
  };
  tenders: TenderOpsTender[];
  vaultDocs: {
    id: string;
    title: string;
    category: string;
    version: string;
    status: string;
    isConfidential: boolean;
    expiresAt: string | null;
    referenceNote: string | null;
    uploadedBy: string;
    fileId: string;
    originalName: string;
    sizeBytes: number;
    isEncrypted: boolean;
    scanStatus: string;
  }[];
  notifications: {
    id: string;
    type: string;
    title: string;
    message: string;
    dueDate: string | null;
    isRead: boolean;
    emailStatus: string;
    createdAt: string;
  }[];
  rfps: {
    id: string;
    referenceCode: string;
    title: string;
    category: string;
    status: string;
    budgetRange: string | null;
    closingDate: string | null;
    inquiryCount: number;
  }[];
}

type OpsTab =
  | "pipeline"
  | "eligibility"
  | "evaluation"
  | "vault"
  | "preparation"
  | "calendar"
  | "analytics"
  | "rfps";

export function TenderOpsWorkspace({ data }: { data: TenderOpsBootstrap }) {
  const router = useRouter();
  const [tab, setTab] = useState<OpsTab>("pipeline");
  const [sortBy, setSortBy] = useState<"closing" | "latest" | "value" | "it">("closing");
  const [selectedTenderId, setSelectedTenderId] = useState(data.tenders[0]?.id || "");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  const can = (perm: AppPermission) => data.user.permissions.includes(perm);
  const selectedTender = data.tenders.find((t) => t.id === selectedTenderId) || data.tenders[0];

  const notify = (ok: boolean, text: string) => {
    setToast({ ok, text });
    setTimeout(() => setToast(null), 4500);
  };

  async function mutate(url: string, method: string, body?: unknown, successMsg = "Updated.") {
    setBusy(true);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (!res.ok) {
        notify(false, json.error || "Request failed.");
        return null;
      }
      notify(true, successMsg);
      router.refresh();
      return json;
    } catch {
      notify(false, "Network error.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  // Sorted pipeline list
  const sortedTenders = useMemo(() => {
    const arr = [...data.tenders];
    if (sortBy === "closing") {
      arr.sort((a, b) => new Date(a.closingDate).getTime() - new Date(b.closingDate).getTime());
    } else if (sortBy === "value") {
      arr.sort((a, b) => (b.estimatedValueNumeric ?? 0) - (a.estimatedValueNumeric ?? 0));
    } else if (sortBy === "it") {
      arr.sort((a, b) => {
        const itScore = (t: TenderOpsTender) =>
          /it|software|ai|web|mobile|cloud|saas|data|analytics/i.test(`${t.category} ${t.title}`) ? 1 : 0;
        return itScore(b) - itScore(a);
      });
    }
    return arr;
  }, [data.tenders, sortBy]);

  // Eligibility profile & criteria state
  const [profileForm, setProfileForm] = useState({
    ...data.profile,
    incorporationDate: data.profile.incorporationDate || "",
    annualTurnoverInr: data.profile.annualTurnoverInr?.toString() || "",
    netWorthInr: data.profile.netWorthInr?.toString() || "",
    companyAgeYears: data.profile.companyAgeYears?.toString() || "",
    yearsExperience: data.profile.yearsExperience?.toString() || "",
    similarWorksCount: data.profile.similarWorksCount?.toString() || "",
    certifications: data.profile.certifications.join(", "),
    operatingStates: data.profile.operatingStates.join(", "),
    verificationNotes: data.profile.verificationNotes || "",
  });

  const [eligReq, setEligReq] = useState({
    requiredTurnoverInr: "",
    requiredMinYears: "",
    requiresGst: true,
    requiresPan: true,
    requiresUdyam: false,
    requiresDpiit: false,
    requiredCertifications: "",
    requiredGeography: "Maharashtra",
    emdAmountInr: "",
    tenderFee: "",
  });
  const [eligOutput, setEligOutput] = useState<{
    result: string;
    summary: string;
    reasons: { criterion: string; status: string; reason: string }[];
  } | null>(null);

  // Bid evaluation state
  const [scores, setScores] = useState({
    eligibilityScore: 5,
    projectFeasibility: 7,
    technicalReadiness: 7,
    financialFeasibility: 6,
    competitionLevel: 5,
    submissionTimeScore: 6,
    resourceAvailability: 7,
    businessOpportunity: 7,
  });

  // Vault upload state
  const [vaultForm, setVaultForm] = useState({
    title: "",
    category: "CERTIFICATE_OF_INCORPORATION",
    version: "v1.0",
    expiresAt: "",
    referenceNote: "",
    fileId: "",
    fileName: "",
  });

  // Notification create state
  const [notifForm, setNotifForm] = useState({
    type: "CLOSING_DATE",
    title: "",
    message: "",
    dueDate: "",
  });

  // Private RFP create state
  const [rfpForm, setRfpForm] = useState({
    referenceCode: "",
    title: "",
    category: "IT Infrastructure",
    summary: "",
    specification: "",
    budgetRange: "",
    closingDate: "",
  });

  async function handleVaultFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "vault");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) notify(false, json.error || "Upload failed.");
      else {
        setVaultForm((prev) => ({
          ...prev,
          fileId: json.file.id,
          fileName: json.file.originalName,
        }));
        notify(
          true,
          json.file.isEncrypted
            ? "File encrypted (AES-256-GCM) and uploaded."
            : "File validated and uploaded to private vault."
        );
      }
    } catch {
      notify(false, "Upload error.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  // Analytics computed strictly from stored values (quoted vs awarded clearly separated)
  const analytics = useMemo(() => {
    const total = data.tenders.length;
    const underEval = data.tenders.filter((t) =>
      ["UNDER_REVIEW", "ELIGIBILITY_CHECKING", "DOCUMENTS_PREPARATION"].includes(t.pipelineStage)
    ).length;
    const approved = data.tenders.filter((t) => t.pipelineStage === "BID_APPROVED").length;
    const submitted = data.tenders.filter((t) =>
      ["SUBMITTED", "TECHNICAL_EVALUATION", "FINANCIAL_EVALUATION"].includes(t.pipelineStage)
    ).length;
    const won = data.tenders.filter((t) => t.pipelineStage === "WON").length;
    const lost = data.tenders.filter((t) => t.pipelineStage === "LOST").length;
    const totalQuoted = data.tenders.reduce((acc, t) => acc + (t.bidValueNumeric ?? 0), 0);
    const totalAwarded = data.tenders.reduce((acc, t) => acc + (t.awardedValueNumeric ?? 0), 0);
    const totalEmd = data.tenders.reduce((acc, t) => acc + (t.emdAmount ?? 0), 0);

    const byStage = TENDER_PIPELINE_STAGES.map((stage) => ({
      stage: humanizeEnum(stage).slice(0, 14),
      count: data.tenders.filter((t) => t.pipelineStage === stage).length,
    })).filter((x) => x.count > 0);

    return {
      total,
      underEval,
      approved,
      submitted,
      won,
      lost,
      totalQuoted,
      totalAwarded,
      totalEmd,
      byStage,
      valueComparison: [
        { label: "Total Quoted (Bid Value)", amount: totalQuoted },
        { label: "Total Awarded Contracts", amount: totalAwarded },
        { label: "Tracked EMD Exposure", amount: totalEmd },
      ],
    };
  }, [data.tenders]);

  const TABS: { key: OpsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "pipeline", label: "Discovery & Pipeline", icon: Gavel },
    { key: "eligibility", label: "Eligibility Checker", icon: ShieldCheck },
    { key: "evaluation", label: "Bid / No-Bid", icon: Scale },
    { key: "vault", label: "Document Vault", icon: FolderLock },
    { key: "preparation", label: "Bid Preparation", icon: ClipboardCheck },
    { key: "calendar", label: "Deadlines & Alerts", icon: Calendar },
    { key: "analytics", label: "Analytics", icon: Bell },
    { key: "rfps", label: "NORYVANTA RFPs", icon: Briefcase },
  ];

  return (
    <div className="min-h-[85vh] bg-[#F5F8FA] py-8">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5EAF0] bg-white px-6 py-4 shadow-sm">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="px-2">
                <Link href="/admin">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Admin Home
                </Link>
              </Button>
              <Badge variant="teal">Internal Tender Operations</Badge>
              <Badge variant="neutral">{data.user.role}</Badge>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#123653]">
              Government Tender Participation System
            </h1>
            <p className="text-xs text-[#52606F]">
              NORYVANTA · Operated by Noryvanta Global Private Limited
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {toast && (
              <span
                role="status"
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                  toast.ok
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-red-50 text-red-800 border-red-200"
                }`}
              >
                {toast.text}
              </span>
            )}
            <LogoutButton redirectTo="/admin/login" />
          </div>
        </div>

        {/* Portal honesty disclaimer */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            <strong>Operational Compliance Notice:</strong> This module does not scrape or bypass
            CAPTCHAs/authentication on government portals. Actual bid submission must occur on the
            official procurement portal (GeM, CPPP, MahaTenders, etc.). Eligibility & Bid/No-Bid
            checks never assume unverified turnover, experience, or certifications.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E5EAF0] bg-white p-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  tab === t.key
                    ? "bg-[#123653] text-white"
                    : "text-[#52606F] hover:bg-[#F5F8FA] hover:text-[#123653]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Shared Tender Selector on detail tabs */}
        {["eligibility", "evaluation", "preparation"].includes(tab) && (
          <div className="rounded-xl border border-[#E5EAF0] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <Label htmlFor="active-tender-select" className="text-xs">Active Tender Record:</Label>
            <select
              id="active-tender-select"
              value={selectedTender?.id || ""}
              onChange={(e) => setSelectedTenderId(e.target.value)}
              className="h-10 min-w-[280px] flex-1 max-w-2xl rounded-xl border border-[#E5EAF0] bg-white px-3 text-xs font-semibold text-[#123653]"
            >
              {data.tenders.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.referenceNumber}] {t.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* TAB 1: DISCOVERY & PIPELINE */}
        {tab === "pipeline" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {OFFICIAL_GOVERNMENT_PORTALS.slice(0, 4).map((p) => (
                  <a
                    key={p.url}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5EAF0] bg-white px-3 py-1 text-[11px] font-semibold text-[#0E7886] hover:border-[#1597A8]"
                  >
                    {p.name.split(" ")[0]} Portal
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#52606F] font-semibold">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="h-9 rounded-lg border border-[#E5EAF0] bg-white px-2.5 text-xs font-semibold"
                >
                  <option value="closing">Closing Soon</option>
                  <option value="latest">Latest</option>
                  <option value="value">Highest Estimated Value</option>
                  <option value="it">Relevant IT Tenders</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              {sortedTenders.map((t) => {
                const ext = safeExternalUrl(t.officialUrl);
                return (
                  <div key={t.id} className="rounded-2xl border border-[#E5EAF0] bg-white p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-semibold text-[#0E7886]">{t.referenceNumber}</span>
                          <Badge variant={t.isVerified ? "teal" : "warning"}>
                            {t.isVerified ? "Verified" : t.isDemo ? "DEMO / SAMPLE" : "Unverified"}
                          </Badge>
                          <Badge variant="default">{humanizeEnum(t.eligibilityStatus)}</Badge>
                          {t.bidDecision && <Badge variant="sky">{humanizeEnum(t.bidDecision)}</Badge>}
                        </div>
                        <h2 className="text-base font-bold text-[#123653]">{t.title}</h2>
                        <p className="text-xs text-[#52606F] mt-0.5">
                          {t.department} · {t.city || t.state} · Closes {formatDate(t.closingDate)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Pipeline stage"
                          disabled={!can("manage_tenders") || busy}
                          value={t.pipelineStage}
                          onChange={(e) =>
                            mutate(
                              `/api/tender-ops/pipeline/${t.id}`,
                              "PATCH",
                              { pipelineStage: e.target.value },
                              "Pipeline stage updated."
                            )
                          }
                          className="h-9 rounded-lg border border-[#E5EAF0] bg-white px-2.5 text-xs font-semibold text-[#123653]"
                        >
                          {TENDER_PIPELINE_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {humanizeEnum(st)}
                            </option>
                          ))}
                        </select>
                        {ext && (
                          <Button asChild variant="outline" size="sm">
                            <a href={ext} target="_blank" rel="noopener noreferrer">
                              Official Portal
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: ELIGIBILITY CHECKER */}
        {tab === "eligibility" && selectedTender && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                mutate(
                  "/api/tender-ops/profile",
                  "PATCH",
                  {
                    ...profileForm,
                    companyAgeYears: profileForm.companyAgeYears ? Number(profileForm.companyAgeYears) : null,
                    annualTurnoverInr: profileForm.annualTurnoverInr ? Number(profileForm.annualTurnoverInr) : null,
                    netWorthInr: profileForm.netWorthInr ? Number(profileForm.netWorthInr) : null,
                    yearsExperience: profileForm.yearsExperience ? Number(profileForm.yearsExperience) : null,
                    similarWorksCount: profileForm.similarWorksCount ? Number(profileForm.similarWorksCount) : null,
                    certifications: profileForm.certifications.split(",").map((s) => s.trim()).filter(Boolean),
                    operatingStates: profileForm.operatingStates.split(",").map((s) => s.trim()).filter(Boolean),
                  },
                  "Company eligibility profile saved."
                );
              }}
              className="lg:col-span-6 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3"
            >
              <h2 className="text-lg font-bold text-[#123653]">Company Eligibility Profile</h2>
              <p className="text-xs text-[#52606F]">
                Leave unknown fields blank until verified against MCA/financial records.
              </p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="flex items-center gap-2"><input type="checkbox" checked={profileForm.isIncorporated} onChange={(e) => setProfileForm({ ...profileForm, isIncorporated: e.target.checked })} /> Incorporated</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={profileForm.hasGst} onChange={(e) => setProfileForm({ ...profileForm, hasGst: e.target.checked })} /> GST Registered</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={profileForm.hasPan} onChange={(e) => setProfileForm({ ...profileForm, hasPan: e.target.checked })} /> Company PAN Verified</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={profileForm.hasUdyam} onChange={(e) => setProfileForm({ ...profileForm, hasUdyam: e.target.checked })} /> Udyam / MSME</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={profileForm.hasDpiit} onChange={(e) => setProfileForm({ ...profileForm, hasDpiit: e.target.checked })} /> DPIIT Startup</label>
                <label className="flex items-center gap-2 font-semibold text-[#0E7886]"><input type="checkbox" checked={profileForm.profileVerified} onChange={(e) => setProfileForm({ ...profileForm, profileVerified: e.target.checked })} /> Profile Docs Verified</label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" placeholder="Company age (years)" value={profileForm.companyAgeYears} onChange={(e) => setProfileForm({ ...profileForm, companyAgeYears: e.target.value })} />
                <Input type="number" placeholder="Annual turnover (INR)" value={profileForm.annualTurnoverInr} onChange={(e) => setProfileForm({ ...profileForm, annualTurnoverInr: e.target.value })} />
                <Input type="number" placeholder="Net worth (INR)" value={profileForm.netWorthInr} onChange={(e) => setProfileForm({ ...profileForm, netWorthInr: e.target.value })} />
                <Input type="number" placeholder="Similar works count" value={profileForm.similarWorksCount} onChange={(e) => setProfileForm({ ...profileForm, similarWorksCount: e.target.value })} />
              </div>
              <Input placeholder="Certifications (comma-separated, only verified)" value={profileForm.certifications} onChange={(e) => setProfileForm({ ...profileForm, certifications: e.target.value })} />
              <Input placeholder="Operating states (comma-separated)" value={profileForm.operatingStates} onChange={(e) => setProfileForm({ ...profileForm, operatingStates: e.target.value })} />
              <Button type="submit" disabled={!can("manage_tenders") || busy}>Save Profile</Button>
            </form>

            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                const res = await mutate(
                  "/api/tender-ops/eligibility",
                  "POST",
                  {
                    tenderId: selectedTender.id,
                    requiredTurnoverInr: eligReq.requiredTurnoverInr ? Number(eligReq.requiredTurnoverInr) : null,
                    requiredMinYears: eligReq.requiredMinYears ? Number(eligReq.requiredMinYears) : null,
                    requiresGst: eligReq.requiresGst,
                    requiresPan: eligReq.requiresPan,
                    requiresUdyam: eligReq.requiresUdyam,
                    requiresDpiit: eligReq.requiresDpiit,
                    requiredCertifications: eligReq.requiredCertifications.split(",").map((s) => s.trim()).filter(Boolean),
                    requiredGeography: eligReq.requiredGeography,
                    emdAmountInr: eligReq.emdAmountInr ? Number(eligReq.emdAmountInr) : null,
                    tenderFee: eligReq.tenderFee,
                  },
                  "Eligibility evaluated."
                );
                if (res?.evaluation) setEligOutput(res.evaluation);
              }}
              className="lg:col-span-6 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3"
            >
              <h2 className="text-lg font-bold text-[#123653]">Evaluate Selected Tender</h2>
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" placeholder="Required turnover (INR)" value={eligReq.requiredTurnoverInr} onChange={(e) => setEligReq({ ...eligReq, requiredTurnoverInr: e.target.value })} />
                <Input type="number" placeholder="Min operating years" value={eligReq.requiredMinYears} onChange={(e) => setEligReq({ ...eligReq, requiredMinYears: e.target.value })} />
                <Input type="number" placeholder="EMD amount (INR)" value={eligReq.emdAmountInr} onChange={(e) => setEligReq({ ...eligReq, emdAmountInr: e.target.value })} />
                <Input placeholder="Tender fee" value={eligReq.tenderFee} onChange={(e) => setEligReq({ ...eligReq, tenderFee: e.target.value })} />
              </div>
              <Input placeholder="Required certifications (comma-separated)" value={eligReq.requiredCertifications} onChange={(e) => setEligReq({ ...eligReq, requiredCertifications: e.target.value })} />
              <Input placeholder="Geographical eligibility" value={eligReq.requiredGeography} onChange={(e) => setEligReq({ ...eligReq, requiredGeography: e.target.value })} />
              <div className="flex flex-wrap gap-3 text-xs">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={eligReq.requiresGst} onChange={(e) => setEligReq({ ...eligReq, requiresGst: e.target.checked })} /> GST Required</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={eligReq.requiresPan} onChange={(e) => setEligReq({ ...eligReq, requiresPan: e.target.checked })} /> PAN Required</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={eligReq.requiresUdyam} onChange={(e) => setEligReq({ ...eligReq, requiresUdyam: e.target.checked })} /> Udyam Required</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={eligReq.requiresDpiit} onChange={(e) => setEligReq({ ...eligReq, requiresDpiit: e.target.checked })} /> DPIIT Required</label>
              </div>
              <Button type="submit" disabled={!can("check_eligibility") || busy}>Run Eligibility Check</Button>

              {eligOutput && (
                <div className="mt-4 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#123653]">Result:</span>
                    <Badge variant={eligOutput.result === "ELIGIBLE" ? "success" : eligOutput.result === "NOT_ELIGIBLE" ? "danger" : "warning"}>
                      {humanizeEnum(eligOutput.result)}
                    </Badge>
                  </div>
                  <p className="text-[#52606F]">{eligOutput.summary}</p>
                  <ul className="space-y-1.5 pt-2 border-t border-[#E5EAF0]">
                    {eligOutput.reasons.map((r) => (
                      <li key={r.criterion}>
                        <strong className={r.status === "PASS" ? "text-emerald-800" : r.status === "FAIL" ? "text-red-800" : "text-amber-900"}>
                          [{r.status}] {r.criterion}:
                        </strong>{" "}
                        {r.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </form>
          </div>
        )}

        {/* TAB 3: BID / NO-BID DECISION */}
        {tab === "evaluation" && selectedTender && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                mutate(
                  "/api/tender-ops/evaluations",
                  "POST",
                  { tenderId: selectedTender.id, ...scores },
                  "Bid evaluation recorded."
                );
              }}
              className="lg:col-span-6 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3"
            >
              <h2 className="text-lg font-bold text-[#123653]">Bid / No-Bid Evaluation (0–10)</h2>
              {([
                ["eligibilityScore", "Eligibility Confidence"],
                ["projectFeasibility", "Project Feasibility"],
                ["technicalReadiness", "Technical Readiness"],
                ["financialFeasibility", "Financial Feasibility"],
                ["competitionLevel", "Competition Favorability"],
                ["submissionTimeScore", "Submission Time Adequacy"],
                ["resourceAvailability", "Resource Availability"],
                ["businessOpportunity", "Strategic Business Opportunity"],
              ] as [keyof typeof scores, string][]).map(([key, label]) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{label}</span>
                    <span className="text-[#0E7886]">{scores[key]} / 10</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={scores[key]}
                    onChange={(e) => setScores({ ...scores, [key]: Number(e.target.value) })}
                    className="w-full accent-[#123653]"
                  />
                </div>
              ))}
              <Button type="submit" disabled={!can("evaluate_bid") || busy} className="w-full">
                Calculate Recommendation & Submit for Approval
              </Button>
            </form>

            <div className="lg:col-span-6 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#123653]">Evaluation History & Approvals</h2>
              {selectedTender.evaluations.length === 0 ? (
                <p className="text-sm text-[#52606F]">No evaluations recorded for this tender yet.</p>
              ) : (
                selectedTender.evaluations.map((ev) => (
                  <div key={ev.id} className="rounded-xl border border-[#E5EAF0] p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#123653]">Score: {ev.weightedScore}/100</span>
                      <div className="flex gap-1.5">
                        <Badge variant={ev.recommendation === "PROCEED" ? "success" : ev.recommendation === "DO_NOT_BID" ? "danger" : "warning"}>
                          {humanizeEnum(ev.recommendation)}
                        </Badge>
                        <Badge variant="neutral">{ev.managementStatus}</Badge>
                      </div>
                    </div>
                    <p className="text-[#52606F]">{ev.rationale}</p>
                    {can("approve_bid") && ev.managementStatus === "Pending Approval" && (
                      <div className="flex gap-2 pt-1">
                        <Button size="sm" onClick={() => mutate("/api/tender-ops/evaluations", "PATCH", { evaluationId: ev.id, action: "Approved" }, "Bid approved.")}>
                          Approve Bid
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => mutate("/api/tender-ops/evaluations", "PATCH", { evaluationId: ev.id, action: "Rejected" }, "Bid rejected.")}>
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: DOCUMENT VAULT */}
        {tab === "vault" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                const res = await mutate("/api/tender-ops/vault", "POST", vaultForm, "Document saved to vault.");
                if (res) setVaultForm({ title: "", category: "CERTIFICATE_OF_INCORPORATION", version: "v1.0", expiresAt: "", referenceNote: "", fileId: "", fileName: "" });
              }}
              className="lg:col-span-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3 h-fit"
            >
              <h2 className="text-lg font-bold text-[#123653]">Upload Confidential Vault Document</h2>
              <p className="text-xs text-[#52606F]">
                Stored outside public folders. Encrypted with AES-256-GCM when <code className="font-mono">VAULT_ENCRYPTION_KEY</code> is set.
              </p>
              <Input required placeholder="Document title" value={vaultForm.title} onChange={(e) => setVaultForm({ ...vaultForm, title: e.target.value })} />
              <select value={vaultForm.category} onChange={(e) => setVaultForm({ ...vaultForm, category: e.target.value })} className="h-11 w-full rounded-xl border border-[#E5EAF0] px-3 text-sm">
                {VAULT_DOC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{humanizeEnum(c)}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Version (v1.0)" value={vaultForm.version} onChange={(e) => setVaultForm({ ...vaultForm, version: e.target.value })} />
                <Input type="date" aria-label="Expiry date" value={vaultForm.expiresAt} onChange={(e) => setVaultForm({ ...vaultForm, expiresAt: e.target.value })} />
              </div>
              <Input placeholder="Reference note" value={vaultForm.referenceNote} onChange={(e) => setVaultForm({ ...vaultForm, referenceNote: e.target.value })} />
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="vault-file-input" className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] px-4 text-xs font-semibold text-[#123653] cursor-pointer">
                  <Upload className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
                  Select File
                </label>
                <input id="vault-file-input" type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp" onChange={handleVaultFile} className="sr-only" />
                {vaultForm.fileName && <span className="text-xs font-semibold text-emerald-800">{vaultForm.fileName}</span>}
              </div>
              <Button type="submit" disabled={!can("manage_vault") || !vaultForm.fileId || busy} className="w-full">
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Save to Vault
              </Button>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#123653]">Vault Repository ({data.vaultDocs.length})</h2>
              {data.vaultDocs.length === 0 ? (
                <p className="text-sm text-[#52606F]">No documents uploaded to the vault yet.</p>
              ) : (
                data.vaultDocs.map((doc) => (
                  <div key={doc.id} className="rounded-xl border border-[#E5EAF0] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="text-sm font-bold text-[#123653]">{doc.title} ({doc.version})</p>
                      <p className="text-[#52606F]">
                        {humanizeEnum(doc.category)} · {formatBytes(doc.sizeBytes)}
                        {doc.expiresAt ? ` · Expires ${formatDate(doc.expiresAt)}` : ""}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        <Badge variant={doc.status === "EXPIRED" ? "danger" : doc.status === "EXPIRING_SOON" ? "warning" : "success"}>{humanizeEnum(doc.status)}</Badge>
                        <Badge variant="neutral">{doc.isEncrypted ? "AES-256 Encrypted" : "Unencrypted Local"}</Badge>
                        <Badge variant="neutral">Scan: {doc.scanStatus}</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {can("download_vault_doc") && (
                        <Button asChild size="sm" variant="outline">
                          <a href={`/api/files/${doc.fileId}`}>
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            Download
                          </a>
                        </Button>
                      )}
                      {can("manage_vault") && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Permanently delete vault document "${doc.title}"?`)) {
                              mutate(`/api/tender-ops/vault/${doc.id}`, "DELETE", undefined, "Vault record removed.");
                            }
                          }}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          aria-label="Delete vault document"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: BID PREPARATION */}
        {tab === "preparation" && selectedTender && (
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#123653]">Bid Preparation Checklists & Templates</h2>
                <p className="text-xs text-[#52606F]">
                  Covers Technical Bid, Financial Bid, Supporting Docs, Eligibility, Declarations, and Management Approval.
                </p>
              </div>
              {selectedTender.checklistItems.length === 0 && can("manage_tenders") && (
                <Button onClick={() => mutate("/api/tender-ops/checklists", "POST", { mode: "init", tenderId: selectedTender.id }, "Checklist templates initialized.")}>
                  Initialize Standard Checklist
                </Button>
              )}
            </div>
            {selectedTender.checklistItems.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedTender.checklistItems.map((item) => (
                  <label key={item.id} className="flex items-start gap-3 rounded-xl border border-[#E5EAF0] p-4 cursor-pointer hover:bg-[#F5F8FA]">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      disabled={!can("manage_tenders") || busy}
                      onChange={(e) => mutate("/api/tender-ops/checklists", "PATCH", { id: item.id, completed: e.target.checked }, "Checklist updated.")}
                      className="mt-1 h-4 w-4 accent-[#123653]"
                    />
                    <div className="text-xs">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <Badge variant="neutral">{humanizeEnum(item.section)}</Badge>
                        {item.templateType && <span className="text-[#0E7886] font-semibold">{item.templateType}</span>}
                      </div>
                      <p className={`text-sm font-semibold ${item.completed ? "line-through text-[#6B7785]" : "text-[#123653]"}`}>
                        {item.label}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: DEADLINES & REMINDERS */}
        {tab === "calendar" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                const res = await mutate("/api/tender-ops/notifications", "POST", { ...notifForm, tenderId: selectedTender?.id || "" }, "Reminder created.");
                if (res) setNotifForm({ type: "CLOSING_DATE", title: "", message: "", dueDate: "" });
              }}
              className="lg:col-span-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3 h-fit"
            >
              <h2 className="text-lg font-bold text-[#123653]">Create Deadline Reminder</h2>
              <select value={notifForm.type} onChange={(e) => setNotifForm({ ...notifForm, type: e.target.value })} className="h-11 w-full rounded-xl border border-[#E5EAF0] px-3 text-sm">
                {["CLOSING_DATE", "PRE_BID_MEETING", "DOCUMENT_EXPIRY", "EMD_PAYMENT", "TECH_BID_DEADLINE", "FIN_BID_DEADLINE", "GENERAL"].map((t) => (
                  <option key={t} value={t}>{humanizeEnum(t)}</option>
                ))}
              </select>
              <Input required placeholder="Reminder title" value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} />
              <Input type="date" value={notifForm.dueDate} onChange={(e) => setNotifForm({ ...notifForm, dueDate: e.target.value })} />
              <Textarea required placeholder="Details" value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} className="min-h-[80px]" />
              <Button type="submit" disabled={!can("manage_notifications") || busy} className="w-full">Save Reminder</Button>
            </form>
            <div className="lg:col-span-7 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#123653]">Upcoming Deadlines & Alerts</h2>
              {data.notifications.length === 0 ? (
                <p className="text-sm text-[#52606F]">No custom reminders recorded yet.</p>
              ) : (
                data.notifications.map((n) => (
                  <div key={n.id} className="rounded-xl border border-[#E5EAF0] p-4 flex flex-wrap justify-between gap-2 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="teal">{humanizeEnum(n.type)}</Badge>
                        <Badge variant="neutral">Email: {n.emailStatus}</Badge>
                      </div>
                      <p className="text-sm font-bold text-[#123653] mt-1">{n.title}</p>
                      <p className="text-[#52606F]">{n.message}</p>
                      {n.dueDate && <p className="font-semibold text-[#123653] mt-1">Due: {formatDate(n.dueDate)}</p>}
                    </div>
                    <Button size="sm" variant="outline" onClick={() => mutate("/api/tender-ops/notifications", "PATCH", { id: n.id, isRead: !n.isRead }, "Updated.")}>
                      {n.isRead ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" /> : null}
                      {n.isRead ? "Read" : "Mark Read"}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 7: ANALYTICS */}
        {tab === "analytics" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Discovered", value: analytics.total },
                { label: "Under Evaluation", value: analytics.underEval },
                { label: "Approved / Submitted", value: analytics.approved + analytics.submitted },
                { label: "Won / Lost", value: `${analytics.won} / ${analytics.lost}` },
                { label: "Quoted Bid Value (INR)", value: `₹${analytics.totalQuoted.toLocaleString("en-IN")}` },
                { label: "Awarded Contract Value (INR)", value: `₹${analytics.totalAwarded.toLocaleString("en-IN")}` },
                { label: "EMD Tracked (INR)", value: `₹${analytics.totalEmd.toLocaleString("en-IN")}` },
                { label: "Vault Documents", value: data.vaultDocs.length },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-[#E5EAF0] bg-white p-5">
                  <p className="text-xs font-medium text-[#52606F]">{s.label}</p>
                  <p className="mt-2 text-2xl font-extrabold text-[#123653]">{s.value}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
                <h2 className="text-sm font-bold text-[#123653] mb-4">Quoted vs. Awarded vs. EMD (INR)</h2>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.valueComparison}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                      <XAxis dataKey="label" fontSize={11} stroke="#6B7785" />
                      <YAxis fontSize={11} stroke="#6B7785" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="amount" name="Amount (INR)" fill="#1597A8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
                <h2 className="text-sm font-bold text-[#123653] mb-4">Tenders by Pipeline Stage</h2>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.byStage}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                      <XAxis dataKey="stage" fontSize={10} stroke="#6B7785" />
                      <YAxis allowDecimals={false} fontSize={11} stroke="#6B7785" />
                      <Tooltip />
                      <Bar dataKey="count" name="Tenders" fill="#123653" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: SEPARATE PRIVATE NORYVANTA RFPs */}
        {tab === "rfps" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                const res = await mutate("/api/procurement", "POST", rfpForm, "Private NORYVANTA RFP published.");
                if (res) setRfpForm({ referenceCode: "", title: "", category: "IT Infrastructure", summary: "", specification: "", budgetRange: "", closingDate: "" });
              }}
              className="lg:col-span-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3 h-fit"
            >
              <Badge variant="neutral">Private Procurement (Not Gov Tender)</Badge>
              <h2 className="text-lg font-bold text-[#123653]">Publish NORYVANTA RFP</h2>
              <Input required placeholder="Ref code (e.g. NV-RFP-2026-01)" value={rfpForm.referenceCode} onChange={(e) => setRfpForm({ ...rfpForm, referenceCode: e.target.value })} />
              <Input required placeholder="RFP Title" value={rfpForm.title} onChange={(e) => setRfpForm({ ...rfpForm, title: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input required placeholder="Category" value={rfpForm.category} onChange={(e) => setRfpForm({ ...rfpForm, category: e.target.value })} />
                <Input placeholder="Budget range (optional)" value={rfpForm.budgetRange} onChange={(e) => setRfpForm({ ...rfpForm, budgetRange: e.target.value })} />
              </div>
              <Input type="date" value={rfpForm.closingDate} onChange={(e) => setRfpForm({ ...rfpForm, closingDate: e.target.value })} />
              <Textarea required placeholder="Summary" value={rfpForm.summary} onChange={(e) => setRfpForm({ ...rfpForm, summary: e.target.value })} className="min-h-[70px]" />
              <Textarea required placeholder="Technical specification & submission terms" value={rfpForm.specification} onChange={(e) => setRfpForm({ ...rfpForm, specification: e.target.value })} className="min-h-[100px]" />
              <Button type="submit" disabled={!can("manage_rfp") || busy} className="w-full">Publish Private RFP</Button>
            </form>
            <div className="lg:col-span-7 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#123653]">Published Private RFPs ({data.rfps.length})</h2>
                <Button asChild variant="outline" size="sm">
                  <Link href="/procurement">View Public Page</Link>
                </Button>
              </div>
              {data.rfps.length === 0 ? (
                <p className="text-sm text-[#52606F]">No private procurement notices issued yet.</p>
              ) : (
                data.rfps.map((r) => (
                  <div key={r.id} className="rounded-xl border border-[#E5EAF0] p-4 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-mono font-semibold text-[#0E7886]">{r.referenceCode}</p>
                      <p className="text-sm font-bold text-[#123653]">{r.title}</p>
                      <p className="text-[#52606F]">{r.category} · {r.inquiryCount} supplier inquiry(ies)</p>
                    </div>
                    <Badge variant="neutral">{r.status}</Badge>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
