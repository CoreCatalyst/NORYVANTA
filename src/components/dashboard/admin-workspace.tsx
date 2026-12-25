"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Download,
  FileText,
  Gavel,
  History,
  Inbox,
  LayoutDashboard,
  Loader2,
  Plus,
  Settings,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  Wrench,
  BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LogoutButton } from "@/components/shared/logout-button";
import { formatBytes, formatDate, humanizeEnum } from "@/lib/utils";
import type { SiteSettingsDTO } from "@/lib/data";
import { SocialLinks, SocialPlatformIcon } from "@/components/shared/social-links";
import {
  SOCIAL_PLATFORMS,
  buildWhatsAppUrl,
  getActiveSocialProfiles,
  isValidHttpsUrl,
} from "@/lib/social-config";

export interface AdminBootstrapData {
  user: { id: string; email: string; name: string; role: string };
  counts: {
    totalInquiries: number;
    newInquiries: number;
    totalTenders: number;
    activeTenders: number;
    upcomingDeadlines: number;
    jobApplications: number;
    publishedArticles: number;
    subscribers: number;
  };
  inquiries: {
    id: string;
    inquiryType: string;
    fullName: string;
    email: string;
    phone: string | null;
    company: string | null;
    subject: string;
    message: string;
    serviceRequired: string | null;
    estimatedBudget: string | null;
    timeline: string | null;
    status: string;
    internalNotes: string | null;
    createdAt: string;
    attachment: { id: string; originalName: string; sizeBytes: number } | null;
  }[];
  tenders: {
    id: string;
    slug: string;
    title: string;
    department: string;
    referenceNumber: string;
    state: string;
    location: string;
    category: string;
    summary: string;
    description: string;
    estimatedValue: string | null;
    publishedDate: string;
    closingDate: string;
    officialUrl: string;
    status: string;
    isVerified: boolean;
    isDemo: boolean;
    isPublished: boolean;
  }[];
  articles: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    category: string;
    tags: string[];
    readTimeMins: number;
    status: string;
    isDemo: boolean;
    publishedAt: string | null;
  }[];
  jobs: {
    id: string;
    title: string;
    department: string;
    location: string;
    employmentType: string;
    experience: string;
    isActive: boolean;
    isDemo: boolean;
    applicationCount: number;
  }[];
  applications: {
    id: string;
    jobTitle: string;
    fullName: string;
    email: string;
    phone: string;
    experienceYrs: string | null;
    coverNote: string;
    status: string;
    createdAt: string;
    resume: { id: string; originalName: string; sizeBytes: number } | null;
  }[];
  services: {
    id: string;
    slug: string;
    title: string;
    shortDescription: string;
    fullDescription: string;
    iconName: string;
    category: string;
    sortOrder: number;
    isFeatured: boolean;
    isPublished: boolean;
  }[];
  policies: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    content: string;
    lastReviewed: string;
    isPublished: boolean;
  }[];
  settings: SiteSettingsDTO;
  activeProfile: {
    title: string;
    version: string;
    originalName: string;
    sizeBytes: number;
    fileId: string;
    publishedAt: string;
  } | null;
  users: {
    id: string;
    email: string;
    name: string;
    role: string;
    companyName: string | null;
    isActive: boolean;
    lastLoginAt: string | null;
  }[];
  auditLogs: {
    id: string;
    actorEmail: string;
    action: string;
    entityType: string;
    entityId: string | null;
    createdAt: string;
  }[];
}

type TabKey =
  | "overview"
  | "inquiries"
  | "tenders"
  | "careers"
  | "articles"
  | "services"
  | "policies"
  | "profile"
  | "social"
  | "settings"
  | "security"
  | "audit";

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "inquiries", label: "Inquiries", icon: Inbox },
  { key: "tenders", label: "Tenders", icon: Gavel },
  { key: "careers", label: "Careers", icon: Briefcase },
  { key: "articles", label: "Insights", icon: BookOpen },
  { key: "services", label: "Services", icon: Wrench },
  { key: "policies", label: "Policies", icon: ShieldCheck },
  { key: "profile", label: "Company PDF", icon: FileText },
  { key: "social", label: "Social Media", icon: Share2 },
  { key: "settings", label: "Settings & SEO", icon: Settings },
  { key: "security", label: "Users & Security", icon: Users },
  { key: "audit", label: "Audit Logs", icon: History },
];

export function AdminWorkspace({ data }: { data: AdminBootstrapData }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const isAdmin = data.user.role === "SUPER_ADMIN" || data.user.role === "ADMIN";

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  // --- Tender Create State ---
  const [tenderForm, setTenderForm] = useState(() => ({
    title: "",
    department: "",
    referenceNumber: "",
    state: "Maharashtra",
    location: "",
    category: "Web & Portal Development",
    summary: "",
    description: "",
    estimatedValue: "",
    publishedDate: new Date().toISOString().slice(0, 10),
    closingDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    officialUrl: "https://eprocure.gov.in/eprocure/app",
    status: "OPEN",
    isDemo: false,
    isVerified: false,
    isPublished: false,
  }));

  // --- Article Create State ---
  const [articleForm, setArticleForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "AI_TRENDS",
    tags: "AI, Enterprise",
    readTimeMins: 5,
    status: "PUBLISHED",
  });

  // --- Job Create State ---
  const [jobForm, setJobForm] = useState({
    title: "",
    department: "Software Engineering",
    location: "Remote / India",
    employmentType: "FULL_TIME",
    experience: "2–5 years",
    description: "",
    responsibilities: "Architect modular services\nParticipate in code reviews",
    requiredSkills: "TypeScript, Next.js, PostgreSQL",
  });

  // --- Settings State ---
  const [settingsForm, setSettingsForm] = useState<SiteSettingsDTO>(data.settings);
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  // --- Policy Edit State ---
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>(data.policies[0]?.id || "");
  const activePolicy = data.policies.find((p) => p.id === selectedPolicyId);
  const [policyDraft, setPolicyDraft] = useState({
    title: activePolicy?.title || "",
    summary: activePolicy?.summary || "",
    content: activePolicy?.content || "",
    lastReviewed: activePolicy?.lastReviewed || "Pending Legal Review",
    isPublished: activePolicy?.isPublished ?? true,
  });

  // --- Company Profile PDF Upload State ---
  const [profileTitle, setProfileTitle] = useState("NORYVANTA — Company Profile (Noryvanta Global Private Limited)");
  const [profileVersion, setProfileVersion] = useState("v1.0");
  const [profileDesc, setProfileDesc] = useState("");
  const [profileFileId, setProfileFileId] = useState("");
  const [profileFileName, setProfileFileName] = useState("");

  // --- Chart Data from Live Inquiries ---
  const inquiryStatusCounts = ["NEW", "CONTACTED", "IN_DISCUSSION", "PROPOSAL_SENT", "WON", "LOST"].map(
    (status) => ({
      status: humanizeEnum(status),
      count: data.inquiries.filter((i) => i.status === status).length,
    })
  );

  async function apiMutate(url: string, method: string, body?: unknown, successMsg = "Saved.") {
    setBusy(true);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (!res.ok) {
        notify("err", json.error || "Action failed.");
        return false;
      }
      notify("ok", successMsg);
      router.refresh();
      return true;
    } catch {
      notify("err", "Network error.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function createTender(e: FormEvent) {
    e.preventDefault();
    const ok = await apiMutate("/api/tenders", "POST", tenderForm, "Tender created.");
    if (ok) {
      setTenderForm((prev) => ({
        ...prev,
        title: "",
        department: "",
        referenceNumber: "",
        location: "",
        summary: "",
        description: "",
        estimatedValue: "",
      }));
    }
  }

  async function createArticle(e: FormEvent) {
    e.preventDefault();
    const ok = await apiMutate(
      "/api/admin/articles",
      "POST",
      {
        ...articleForm,
        tags: articleForm.tags.split(",").map((t) => t.trim()).filter(Boolean),
        isDemo: false,
      },
      "Article saved."
    );
    if (ok) {
      setArticleForm({ ...articleForm, title: "", excerpt: "", content: "" });
    }
  }

  async function createJob(e: FormEvent) {
    e.preventDefault();
    const ok = await apiMutate(
      "/api/admin/jobs",
      "POST",
      {
        ...jobForm,
        responsibilities: jobForm.responsibilities.split("\n").map((s) => s.trim()).filter(Boolean),
        requiredSkills: jobForm.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean),
        isActive: true,
        isDemo: false,
      },
      "Job opening created."
    );
    if (ok) {
      setJobForm({ ...jobForm, title: "", description: "" });
    }
  }

  async function uploadProfilePdf(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "company_profile");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) notify("err", json.error || "PDF upload failed.");
      else {
        setProfileFileId(json.file.id);
        setProfileFileName(json.file.originalName);
        notify("ok", "PDF validated and uploaded. Click Publish to activate.");
      }
    } catch {
      notify("err", "Upload failed.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="min-h-[85vh] bg-[#F5F8FA]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8 space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5EAF0] bg-white px-6 py-4 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#123653]">
                Admin Dashboard
              </h1>
              <Badge variant="teal">{data.user.role}</Badge>
            </div>
            <p className="text-xs text-[#52606F]">
              Signed in as {data.user.name} ({data.user.email})
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {toast && (
              <span
                role="status"
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  toast.type === "ok"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {toast.text}
              </span>
            )}
            <Button asChild variant="teal" size="sm">
              <Link href="/admin/tender-ops">
                <Gavel className="h-3.5 w-3.5" aria-hidden="true" />
                Tender Participation Ops
              </Link>
            </Button>
            <LogoutButton redirectTo="/admin/login" />
          </div>
        </div>

        {/* Navigation Tabs */}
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

        {/* TAB: OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Inquiries", value: data.counts.totalInquiries, sub: `${data.counts.newInquiries} new` },
                { label: "Total Tenders", value: data.counts.totalTenders, sub: `${data.counts.activeTenders} active` },
                { label: "Upcoming Deadlines", value: data.counts.upcomingDeadlines, sub: "Next 14 days" },
                { label: "Job Applications", value: data.counts.jobApplications, sub: `${data.jobs.length} roles` },
                { label: "Published Articles", value: data.counts.publishedArticles, sub: "Knowledge hub" },
                { label: "Newsletter Subscribers", value: data.counts.subscribers, sub: "Active opted-in" },
                { label: "Legal Verified", value: data.settings.legalVerified ? "Yes" : "Pending", sub: "Footer/About info" },
                { label: "Company Profile PDF", value: data.activeProfile ? data.activeProfile.version : "None", sub: "Active upload" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-[#E5EAF0] bg-white p-5">
                  <p className="text-xs font-medium text-[#52606F]">{stat.label}</p>
                  <p className="mt-2 text-2xl font-extrabold text-[#123653]">{stat.value}</p>
                  <p className="mt-1 text-[11px] text-[#0E7886] font-medium">{stat.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-[#E5EAF0] bg-white p-6">
                <h2 className="text-sm font-bold text-[#123653] flex items-center gap-2 mb-4">
                  <BarChart3 className="h-4 w-4 text-[#1597A8]" aria-hidden="true" />
                  Inquiry Pipeline Distribution
                </h2>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={inquiryStatusCounts}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF0" />
                      <XAxis dataKey="status" fontSize={11} stroke="#6B7785" />
                      <YAxis allowDecimals={false} fontSize={11} stroke="#6B7785" />
                      <Tooltip />
                      <Bar dataKey="count" fill="#1597A8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-[#E5EAF0] bg-white p-6">
                <h2 className="text-sm font-bold text-[#123653] mb-4">Recent Admin Activities</h2>
                <ul className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {data.auditLogs.slice(0, 8).map((log) => (
                    <li key={log.id} className="rounded-xl bg-[#F5F8FA] px-3.5 py-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#123653]">{log.action}</span>
                        <span className="text-[10px] text-[#52606F]">{formatDate(log.createdAt)}</span>
                      </div>
                      <p className="text-[#52606F] mt-0.5 truncate">
                        {log.actorEmail} · {log.entityType}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB: INQUIRIES */}
        {tab === "inquiries" && (
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#123653]">Customer Inquiries & Project Leads</h2>
            {data.inquiries.length === 0 ? (
              <p className="text-sm text-[#52606F] py-8 text-center">No inquiries submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {data.inquiries.map((inq) => (
                  <div key={inq.id} className="rounded-xl border border-[#E5EAF0] p-4 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#123653]">{inq.subject}</span>
                          <Badge variant="neutral">{humanizeEnum(inq.inquiryType)}</Badge>
                        </div>
                        <p className="text-xs text-[#52606F] mt-1">
                          {inq.fullName} · {inq.email} {inq.phone ? `· ${inq.phone}` : ""}{" "}
                          {inq.company ? `· ${inq.company}` : ""} · {formatDate(inq.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={inq.status}
                          disabled={busy}
                          onChange={(e) =>
                            apiMutate(
                              `/api/admin/inquiries/${inq.id}`,
                              "PATCH",
                              { status: e.target.value },
                              "Inquiry status updated."
                            )
                          }
                          className="h-8 rounded-lg border border-[#E5EAF0] bg-white px-2 text-xs font-semibold text-[#123653]"
                        >
                          {["NEW", "CONTACTED", "IN_DISCUSSION", "PROPOSAL_SENT", "WON", "LOST"].map((s) => (
                            <option key={s} value={s}>{humanizeEnum(s)}</option>
                          ))}
                        </select>
                        {isAdmin && (
                          <button
                            type="button"
                            aria-label="Delete inquiry"
                            onClick={() => {
                              if (window.confirm(`Permanently delete inquiry "${inq.subject}"?`)) {
                                apiMutate(`/api/admin/inquiries/${inq.id}`, "DELETE", undefined, "Inquiry removed.");
                              }
                            }}
                            className="rounded-lg p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-[#172D42]">{inq.message}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#52606F]">
                      {inq.serviceRequired && <span>Service: <strong>{inq.serviceRequired}</strong></span>}
                      {inq.estimatedBudget && <span>Budget: <strong>{inq.estimatedBudget}</strong></span>}
                      {inq.timeline && <span>Timeline: <strong>{inq.timeline}</strong></span>}
                      {inq.attachment && (
                        <a href={`/api/files/${inq.attachment.id}`} className="inline-flex items-center gap-1 font-semibold text-[#0E7886] hover:underline">
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          {inq.attachment.originalName} ({formatBytes(inq.attachment.sizeBytes)})
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: TENDERS */}
        {tab === "tenders" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={createTender} className="lg:col-span-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3 h-fit">
              <h2 className="text-lg font-bold text-[#123653] flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#1597A8]" aria-hidden="true" />
                Add Government Tender
              </h2>
              <div className="space-y-1">
                <Label>Title *</Label>
                <Input required value={tenderForm.title} onChange={(e) => setTenderForm({ ...tenderForm, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Reference No. *</Label>
                  <Input required value={tenderForm.referenceNumber} onChange={(e) => setTenderForm({ ...tenderForm, referenceNumber: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>State *</Label>
                  <Input required value={tenderForm.state} onChange={(e) => setTenderForm({ ...tenderForm, state: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Department / Organization *</Label>
                <Input required value={tenderForm.department} onChange={(e) => setTenderForm({ ...tenderForm, department: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Location *</Label>
                  <Input required value={tenderForm.location} onChange={(e) => setTenderForm({ ...tenderForm, location: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Category *</Label>
                  <Input required value={tenderForm.category} onChange={(e) => setTenderForm({ ...tenderForm, category: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Published Date</Label>
                  <Input type="date" value={tenderForm.publishedDate} onChange={(e) => setTenderForm({ ...tenderForm, publishedDate: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Closing Date</Label>
                  <Input type="date" value={tenderForm.closingDate} onChange={(e) => setTenderForm({ ...tenderForm, closingDate: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Official Government Portal URL *</Label>
                <Input type="url" required value={tenderForm.officialUrl} onChange={(e) => setTenderForm({ ...tenderForm, officialUrl: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Summary *</Label>
                <Textarea required value={tenderForm.summary} onChange={(e) => setTenderForm({ ...tenderForm, summary: e.target.value })} className="min-h-[70px]" />
              </div>
              <div className="space-y-1">
                <Label>Detailed Description *</Label>
                <Textarea required value={tenderForm.description} onChange={(e) => setTenderForm({ ...tenderForm, description: e.target.value })} className="min-h-[80px]" />
              </div>
              <div className="flex flex-wrap gap-4 text-xs pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={tenderForm.isPublished} onChange={(e) => setTenderForm({ ...tenderForm, isPublished: e.target.checked })} />
                  Publish immediately
                </label>
                {isAdmin && (
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={tenderForm.isVerified} onChange={(e) => setTenderForm({ ...tenderForm, isVerified: e.target.checked })} />
                    Mark Verified
                  </label>
                )}
              </div>
              <Button type="submit" disabled={busy} className="w-full">
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Save Tender
              </Button>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#123653]">Existing Tenders ({data.tenders.length})</h2>
              {data.tenders.map((t) => (
                <div key={t.id} className="rounded-xl border border-[#E5EAF0] p-4 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#123653]">{t.title}</p>
                      <p className="text-xs text-[#52606F]">
                        {t.referenceNumber} · {t.state} · Closes {formatDate(t.closingDate)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={t.isVerified ? "teal" : "warning"}>
                        {t.isVerified ? "Verified" : t.isDemo ? "DEMO" : "Unverified"}
                      </Badge>
                      <Badge variant={t.isPublished ? "success" : "neutral"}>
                        {t.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      value={t.status}
                      onChange={(e) =>
                        apiMutate(`/api/admin/tenders/${t.id}`, "PATCH", { status: e.target.value }, "Status updated.")
                      }
                      className="h-8 rounded-lg border border-[#E5EAF0] px-2 text-xs font-semibold"
                    >
                      {["OPEN", "CLOSING_SOON", "CLOSED", "ARCHIVED"].map((s) => (
                        <option key={s} value={s}>{humanizeEnum(s)}</option>
                      ))}
                    </select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        apiMutate(`/api/admin/tenders/${t.id}`, "PATCH", { isPublished: !t.isPublished }, "Visibility updated.")
                      }
                    >
                      {t.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                    {isAdmin && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          apiMutate(
                            `/api/admin/tenders/${t.id}`,
                            "PATCH",
                            { isVerified: !t.isVerified, isDemo: t.isVerified },
                            "Verification updated."
                          )
                        }
                      >
                        {t.isVerified ? "Mark Unverified" : "Verify Tender"}
                      </Button>
                    )}
                    {isAdmin && (
                      <button
                        type="button"
                        aria-label="Delete tender"
                        onClick={() => {
                          if (window.confirm(`Permanently delete tender "${t.title}"?`)) {
                            apiMutate(`/api/admin/tenders/${t.id}`, "DELETE", undefined, "Tender deleted.");
                          }
                        }}
                        className="ml-auto rounded-lg p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: CAREERS */}
        {tab === "careers" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={createJob} className="lg:col-span-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3 h-fit">
              <h2 className="text-lg font-bold text-[#123653]">Post Job Vacancy</h2>
              <Input required placeholder="Role title" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input required placeholder="Department" value={jobForm.department} onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })} />
                <Input required placeholder="Location" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={jobForm.employmentType} onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })} className="h-11 rounded-xl border border-[#E5EAF0] px-3 text-sm">
                  {["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "HYBRID"].map((t) => (
                    <option key={t} value={t}>{humanizeEnum(t)}</option>
                  ))}
                </select>
                <Input required placeholder="Experience (e.g. 2-4 yrs)" value={jobForm.experience} onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })} />
              </div>
              <Textarea required placeholder="Description" value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} />
              <Textarea placeholder="Responsibilities (one per line)" value={jobForm.responsibilities} onChange={(e) => setJobForm({ ...jobForm, responsibilities: e.target.value })} className="min-h-[70px]" />
              <Input placeholder="Skills (comma-separated)" value={jobForm.requiredSkills} onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })} />
              <Button type="submit" disabled={busy} className="w-full">Publish Job</Button>
            </form>

            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
                <h2 className="text-lg font-bold text-[#123653]">Vacancies ({data.jobs.length})</h2>
                {data.jobs.map((j) => (
                  <div key={j.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5EAF0] p-3.5 text-sm">
                    <div>
                      <p className="font-bold text-[#123653]">{j.title}</p>
                      <p className="text-xs text-[#52606F]">{j.department} · {j.location} · {j.applicationCount} applications</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => apiMutate(`/api/admin/jobs/${j.id}`, "PATCH", { isActive: !j.isActive }, "Job updated.")}>
                        {j.isActive ? "Close" : "Reopen"}
                      </Button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Permanently delete job posting "${j.title}"?`)) {
                              apiMutate(`/api/admin/jobs/${j.id}`, "DELETE", undefined, "Deleted.");
                            }
                          }}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          aria-label="Delete job"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
                <h2 className="text-lg font-bold text-[#123653]">Applications ({data.applications.length})</h2>
                {data.applications.length === 0 ? (
                  <p className="text-xs text-[#52606F]">No applications received yet.</p>
                ) : (
                  data.applications.map((a) => (
                    <div key={a.id} className="rounded-xl border border-[#E5EAF0] p-4 space-y-2 text-xs">
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-[#123653]">{a.fullName} — {a.jobTitle}</p>
                          <p className="text-[#52606F]">{a.email} · {a.phone} {a.experienceYrs ? `· ${a.experienceYrs}` : ""}</p>
                        </div>
                        <select
                          value={a.status}
                          onChange={(e) => apiMutate(`/api/admin/applications/${a.id}`, "PATCH", { status: e.target.value }, "Application updated.")}
                          className="h-8 rounded-lg border border-[#E5EAF0] px-2 font-semibold"
                        >
                          {["RECEIVED", "SHORTLISTED", "INTERVIEWING", "REJECTED", "HIRED"].map((s) => (
                            <option key={s} value={s}>{humanizeEnum(s)}</option>
                          ))}
                        </select>
                      </div>
                      <p className="text-[#172D42]">{a.coverNote}</p>
                      {a.resume && (
                        <a href={`/api/files/${a.resume.id}`} className="inline-flex items-center gap-1 font-semibold text-[#0E7886] hover:underline">
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Download Resume: {a.resume.originalName} ({formatBytes(a.resume.sizeBytes)})
                        </a>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: ARTICLES */}
        {tab === "articles" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={createArticle} className="lg:col-span-5 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3 h-fit">
              <h2 className="text-lg font-bold text-[#123653]">Publish Insight Article</h2>
              <Input required placeholder="Article title" value={articleForm.title} onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })} />
              <select value={articleForm.category} onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })} className="h-11 w-full rounded-xl border border-[#E5EAF0] px-3 text-sm">
                {["AI_TRENDS", "SOFTWARE_DEVELOPMENT", "TECHNOLOGY_INNOVATION", "DIGITAL_TRANSFORMATION", "BUSINESS_AUTOMATION", "TUTORIAL", "CASE_STUDY"].map((c) => (
                  <option key={c} value={c}>{humanizeEnum(c)}</option>
                ))}
              </select>
              <Textarea required placeholder="Short excerpt" value={articleForm.excerpt} onChange={(e) => setArticleForm({ ...articleForm, excerpt: e.target.value })} className="min-h-[70px]" />
              <Textarea required placeholder="Markdown content (headings, lists, paragraphs)" value={articleForm.content} onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })} className="min-h-[150px]" />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Tags (comma-separated)" value={articleForm.tags} onChange={(e) => setArticleForm({ ...articleForm, tags: e.target.value })} />
                <Input type="number" min={1} max={60} value={articleForm.readTimeMins} onChange={(e) => setArticleForm({ ...articleForm, readTimeMins: Number(e.target.value) })} />
              </div>
              <Button type="submit" disabled={busy} className="w-full">Save Article</Button>
            </form>
            <div className="lg:col-span-7 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-[#123653]">Articles ({data.articles.length})</h2>
              {data.articles.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5EAF0] p-4">
                  <div>
                    <p className="text-sm font-bold text-[#123653]">{a.title}</p>
                    <p className="text-xs text-[#52606F]">{humanizeEnum(a.category)} · {a.status} {a.isDemo ? "· Sample" : ""}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => apiMutate(`/api/admin/articles/${a.id}`, "PATCH", { status: a.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED" }, "Status updated.")}>
                      {a.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </Button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Permanently delete article "${a.title}"?`)) {
                            apiMutate(`/api/admin/articles/${a.id}`, "DELETE", undefined, "Deleted.");
                          }
                        }}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label="Delete article"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: SERVICES */}
        {tab === "services" && (
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#123653]">Manage Core Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.services.map((s) => (
                <div key={s.id} className="rounded-xl border border-[#E5EAF0] p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#123653]">{s.title}</p>
                    <p className="text-xs text-[#52606F] mt-1">{s.shortDescription}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => apiMutate(`/api/admin/services/${s.id}`, "PATCH", { isPublished: !s.isPublished }, "Service visibility toggled.")}
                  >
                    {s.isPublished ? "Published" : "Hidden"}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: POLICIES */}
        {tab === "policies" && (
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#123653]">Edit Legal Policies (Markdown)</h2>
              <select
                value={selectedPolicyId}
                onChange={(e) => {
                  const p = data.policies.find((x) => x.id === e.target.value);
                  setSelectedPolicyId(e.target.value);
                  if (p) {
                    setPolicyDraft({
                      title: p.title,
                      summary: p.summary,
                      content: p.content,
                      lastReviewed: p.lastReviewed,
                      isPublished: p.isPublished,
                    });
                  }
                }}
                className="h-10 rounded-xl border border-[#E5EAF0] px-3 text-sm font-semibold"
              >
                {data.policies.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Policy Title</Label>
                <Input value={policyDraft.title} onChange={(e) => setPolicyDraft({ ...policyDraft, title: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Review Status Label</Label>
                <Input value={policyDraft.lastReviewed} onChange={(e) => setPolicyDraft({ ...policyDraft, lastReviewed: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Summary</Label>
              <Input value={policyDraft.summary} onChange={(e) => setPolicyDraft({ ...policyDraft, summary: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Content (Markdown)</Label>
              <Textarea value={policyDraft.content} onChange={(e) => setPolicyDraft({ ...policyDraft, content: e.target.value })} className="min-h-[260px] font-mono text-xs" />
            </div>
            {isAdmin ? (
              <Button disabled={busy} onClick={() => apiMutate(`/api/admin/policies/${selectedPolicyId}`, "PATCH", policyDraft, "Policy updated.")}>
                Save Policy Changes
              </Button>
            ) : (
              <p className="text-xs text-[#52606F]">Admin role required to modify legal policies.</p>
            )}
          </div>
        )}

        {/* TAB: COMPANY PROFILE PDF */}
        {tab === "profile" && (
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-5 max-w-2xl">
            <h2 className="text-lg font-bold text-[#123653]">Company Profile PDF Manager</h2>
            {data.activeProfile && (
              <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-[#123653]">{data.activeProfile.title} ({data.activeProfile.version})</p>
                  <p className="text-xs text-[#52606F]">{data.activeProfile.originalName} · {formatBytes(data.activeProfile.sizeBytes)}</p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <a href={`/api/files/${data.activeProfile.fileId}`}>Download</a>
                </Button>
              </div>
            )}

            <div className="space-y-3">
              <Input value={profileTitle} onChange={(e) => setProfileTitle(e.target.value)} placeholder="Profile title" />
              <Input value={profileVersion} onChange={(e) => setProfileVersion(e.target.value)} placeholder="Version (e.g. v1.0)" />
              <Textarea value={profileDesc} onChange={(e) => setProfileDesc(e.target.value)} placeholder="Optional release note" className="min-h-[70px]" />
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="profile-pdf-input" className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] px-4 text-xs font-semibold text-[#123653] cursor-pointer hover:bg-[#EBF1F5]">
                  <Upload className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
                  Upload Company Profile PDF
                </label>
                <input id="profile-pdf-input" type="file" accept=".pdf" onChange={uploadProfilePdf} className="sr-only" />
                {profileFileName && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {profileFileName}
                  </span>
                )}
              </div>
              {isAdmin && (
                <Button
                  disabled={!profileFileId || busy}
                  onClick={() =>
                    apiMutate(
                      "/api/admin/company-profile",
                      "POST",
                      { title: profileTitle, version: profileVersion, description: profileDesc, fileId: profileFileId },
                      "Company profile PDF published."
                    )
                  }
                >
                  Publish Active PDF
                </Button>
              )}
            </div>
          </div>
        )}

        {/* TAB: SOCIAL MEDIA SETTINGS */}
        {tab === "social" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#123653]">Social Media Profiles</h2>
                  <p className="text-xs text-[#52606F] mt-0.5">
                    Only HTTPS URLs are accepted. Unconfigured or disabled platforms remain strictly hidden on the public website.
                  </p>
                </div>
                <Badge variant="teal">
                  {getActiveSocialProfiles(settingsForm).length} active on site
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SOCIAL_PLATFORMS.map((platform) => {
                  const rawUrl = String(settingsForm[platform.urlField] ?? "");
                  const enabled = Boolean(settingsForm[platform.enabledField]);
                  const hasUrl = rawUrl.trim().length > 0;
                  const validUrl = !hasUrl || isValidHttpsUrl(rawUrl);

                  return (
                    <div
                      key={platform.key}
                      className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA]/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5EAF0] bg-white text-[#123653]">
                            <SocialPlatformIcon platform={platform.key} className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#123653]">{platform.label}</p>
                            <p className="text-[11px] text-[#52606F]">{platform.description}</p>
                          </div>
                        </div>
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123653] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enabled}
                            onChange={(e) =>
                              setSettingsForm({
                                ...settingsForm,
                                [platform.enabledField]: e.target.checked,
                              })
                            }
                            className="h-4 w-4 accent-[#123653]"
                          />
                          Enabled
                        </label>
                      </div>

                      <div className="space-y-1">
                        <Input
                          type="url"
                          placeholder={platform.placeholder}
                          value={rawUrl}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              [platform.urlField]: e.target.value,
                            })
                          }
                        />
                        {!validUrl ? (
                          <p className="text-[11px] font-medium text-red-700">
                            Enter a valid https:// URL before saving.
                          </p>
                        ) : !hasUrl ? (
                          <p className="text-[11px] text-[#52606F]">Hidden until a verified HTTPS URL is added.</p>
                        ) : !enabled ? (
                          <p className="text-[11px] text-amber-800">Disabled — icon hidden from visitors.</p>
                        ) : (
                          <p className="text-[11px] text-emerald-800 font-medium">Visible in footer, homepage strip, and contact page.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Live preview */}
              <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#123653]">
                  Live Icon Preview (Connect With NORYVANTA)
                </p>
                {getActiveSocialProfiles(settingsForm).length > 0 ? (
                  <SocialLinks profiles={getActiveSocialProfiles(settingsForm)} variant="icon" />
                ) : (
                  <p className="text-xs text-[#52606F]">No social icons are currently enabled with valid HTTPS URLs.</p>
                )}
              </div>
            </div>

            {/* WhatsApp Business & Google Maps Settings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#123653]">WhatsApp Business Contact</h3>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123653] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.whatsappEnabled}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsappEnabled: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#123653]"
                    />
                    Show Floating Button
                  </label>
                </div>
                <div className="space-y-1">
                  <Label>International Phone Number</Label>
                  <Input
                    value={settingsForm.whatsappNumber}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                    placeholder="+91 7507897697"
                  />
                </div>
                <div className="space-y-1">
                  <Label>Pre-Filled Greeting Message</Label>
                  <Textarea
                    value={settingsForm.whatsappMessage}
                    onChange={(e) => setSettingsForm({ ...settingsForm, whatsappMessage: e.target.value })}
                    className="min-h-[80px]"
                  />
                </div>
                {buildWhatsAppUrl(settingsForm.whatsappNumber, settingsForm.whatsappMessage) && (
                  <a
                    href={buildWhatsAppUrl(settingsForm.whatsappNumber, settingsForm.whatsappMessage)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-semibold text-[#0E7886] hover:underline"
                  >
                    Test WhatsApp click-to-chat link →
                  </a>
                )}
                <p className="text-[11px] text-[#52606F]">
                  Note: Confirm this number is active on WhatsApp Business before launching live campaigns.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
                <h3 className="text-base font-bold text-[#123653]">Google Maps Directions Link</h3>
                <div className="space-y-1">
                  <Label>Directions URL (https://)</Label>
                  <Input
                    type="url"
                    value={settingsForm.googleMapsDirectionsUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, googleMapsDirectionsUrl: e.target.value })
                    }
                    placeholder="https://www.google.com/maps/dir/?api=1&destination=..."
                  />
                  {settingsForm.googleMapsDirectionsUrl.trim() &&
                    !isValidHttpsUrl(settingsForm.googleMapsDirectionsUrl) && (
                      <p className="text-[11px] font-medium text-red-700">
                        Directions link must start with https://
                      </p>
                    )}
                </div>
                <p className="text-xs text-[#52606F]">
                  Leave blank to automatically derive a directions link from the registered Nagpur
                  office address without inventing coordinates or a Google Business Profile URL.
                </p>
              </div>
            </div>

            {isAdmin ? (
              <Button
                disabled={busy}
                onClick={() =>
                  apiMutate(
                    "/api/admin/settings",
                    "PATCH",
                    settingsForm,
                    "Social media & business contact settings saved."
                  )
                }
              >
                Save Social Media Settings
              </Button>
            ) : (
              <p className="text-xs text-[#52606F]">
                Admin role required to update social media settings.
              </p>
            )}
          </div>
        )}

        {/* TAB: SETTINGS & SEO */}
        {tab === "settings" && (
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#123653]">Website, Legal Info & SEO Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {([
                ["brandName", "Brand Name"],
                ["companyName", "Company Name"],
                ["tagline", "Tagline"],
                ["legalCompanyName", "Legal Company Name"],
                ["cin", "CIN"],
                ["gstin", "GSTIN"],
                ["incorporationDate", "Incorporation Date"],
                ["officialEmail", "Official Email"],
                ["businessPhone", "Business Phone"],
                ["registeredAddress", "Registered Office Address"],
                ["googleMapsEmbedUrl", "Google Maps Embed URL (https://www.google.com/maps/embed...)"],
                ["gaMeasurementId", "Google Analytics Measurement ID (G-XXXXXXXXXX)"],
                ["seoTitle", "Default SEO Title"],
                ["seoKeywords", "SEO Keywords"],
              ] as [keyof SiteSettingsDTO, string][]).map(([key, label]) => (
                <div key={key} className="space-y-1">
                  <Label>{label}</Label>
                  <Input
                    value={String(settingsForm[key] ?? "")}
                    onChange={(e) => setSettingsForm({ ...settingsForm, [key]: e.target.value })}
                  />
                </div>
              ))}
              <div className="md:col-span-2 space-y-1">
                <Label>Default SEO Description</Label>
                <Textarea
                  value={settingsForm.seoDescription}
                  onChange={(e) => setSettingsForm({ ...settingsForm, seoDescription: e.target.value })}
                  className="min-h-[80px]"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-[#123653] cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.legalVerified}
                onChange={(e) => setSettingsForm({ ...settingsForm, legalVerified: e.target.checked })}
                className="h-4 w-4 accent-[#123653]"
              />
              I confirm that the legal company details above have been officially verified.
            </label>
            {isAdmin ? (
              <Button disabled={busy} onClick={() => apiMutate("/api/admin/settings", "PATCH", settingsForm, "Site & SEO settings saved.")}>
                Save All Settings
              </Button>
            ) : (
              <p className="text-xs text-[#52606F]">Admin role required to update global settings.</p>
            )}
          </div>
        )}

        {/* TAB: USERS & SECURITY */}
        {tab === "security" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                if (pwdForm.newPassword !== pwdForm.confirmPassword) {
                  notify("err", "New passwords do not match.");
                  return;
                }
                const ok = await apiMutate(
                  "/api/auth/change-password",
                  "POST",
                  {
                    currentPassword: pwdForm.currentPassword,
                    newPassword: pwdForm.newPassword,
                  },
                  "Password updated and other sessions revoked."
                );
                if (ok) setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
              }}
              className="lg:col-span-4 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3 h-fit"
            >
              <h2 className="text-lg font-bold text-[#123653]">Change My Password</h2>
              <p className="text-xs text-[#52606F]">
                Updating your password immediately revokes all other active sessions.
              </p>
              <div className="space-y-1">
                <Label>Current Password</Label>
                <Input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>New Password</Label>
                <Input
                  type="password"
                  required
                  placeholder="Min 10 chars, upper, lower, digit"
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Confirm New Password</Label>
                <Input
                  type="password"
                  required
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                />
              </div>
              <Button type="submit" disabled={busy} className="w-full">
                Update Password
              </Button>
            </form>

            <div className="lg:col-span-8 rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#123653]">Users & Role Management</h2>
                <Badge variant="neutral">{data.users.length} accounts</Badge>
              </div>
              {!isAdmin ? (
                <p className="text-xs text-[#52606F]">Admin role required to manage user roles.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E5EAF0] text-[#52606F]">
                      <tr>
                        <th className="py-2 pr-3 font-semibold">User</th>
                        <th className="py-2 pr-3 font-semibold">Role</th>
                        <th className="py-2 pr-3 font-semibold">Status</th>
                        <th className="py-2 pr-3 font-semibold">Last Login</th>
                        <th className="py-2 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAF0]">
                      {data.users.map((u) => {
                        const isSelf = u.id === data.user.id;
                        return (
                          <tr key={u.id}>
                            <td className="py-2.5 pr-3">
                              <p className="font-bold text-[#123653]">{u.name}</p>
                              <p className="text-[#52606F]">{u.email}</p>
                            </td>
                            <td className="py-2.5 pr-3">
                              <select
                                aria-label={`Role for ${u.email}`}
                                disabled={isSelf || busy || (u.role === "SUPER_ADMIN" && data.user.role !== "SUPER_ADMIN")}
                                value={u.role}
                                onChange={(e) => {
                                  if (window.confirm(`Change role for ${u.email} to ${e.target.value}? Active sessions will be revoked.`)) {
                                    apiMutate(`/api/admin/users/${u.id}`, "PATCH", { role: e.target.value }, "User role updated.");
                                  }
                                }}
                                className="h-8 rounded-lg border border-[#E5EAF0] bg-white px-2 text-xs font-semibold"
                              >
                                {[
                                  "SUPER_ADMIN",
                                  "DIRECTOR",
                                  "ADMIN",
                                  "TENDER_MANAGER",
                                  "TENDER_EXECUTIVE",
                                  "FINANCE_MANAGER",
                                  "DOCUMENT_MANAGER",
                                  "EDITOR",
                                  "VIEWER",
                                  "CLIENT",
                                ].map((r) => (
                                  <option key={r} value={r}>{r}</option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2.5 pr-3">
                              <Badge variant={u.isActive ? "success" : "danger"}>
                                {u.isActive ? "Active" : "Disabled"}
                              </Badge>
                            </td>
                            <td className="py-2.5 pr-3 text-[#52606F] whitespace-nowrap">
                              {u.lastLoginAt ? formatDate(u.lastLoginAt) : "Never"}
                            </td>
                            <td className="py-2.5">
                              {!isSelf && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={busy || (u.role === "SUPER_ADMIN" && data.user.role !== "SUPER_ADMIN")}
                                  onClick={() => {
                                    const verb = u.isActive ? "deactivate" : "reactivate";
                                    if (window.confirm(`Are you sure you want to ${verb} ${u.email}?`)) {
                                      apiMutate(`/api/admin/users/${u.id}`, "PATCH", { isActive: !u.isActive }, "User status updated.");
                                    }
                                  }}
                                >
                                  {u.isActive ? "Deactivate" : "Activate"}
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: AUDIT LOGS */}
        {tab === "audit" && (
          <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#123653]">Administrative Audit Logs</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5EAF0] text-[#52606F]">
                  <tr>
                    <th className="py-2.5 pr-4 font-semibold">Timestamp</th>
                    <th className="py-2.5 pr-4 font-semibold">Actor</th>
                    <th className="py-2.5 pr-4 font-semibold">Action</th>
                    <th className="py-2.5 pr-4 font-semibold">Entity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF0]">
                  {data.auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-4 text-[#52606F] whitespace-nowrap">{formatDate(log.createdAt)}</td>
                      <td className="py-2.5 pr-4 font-medium text-[#172D42]">{log.actorEmail}</td>
                      <td className="py-2.5 pr-4 font-mono font-semibold text-[#123653]">{log.action}</td>
                      <td className="py-2.5 pr-4 text-[#52606F]">{log.entityType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
