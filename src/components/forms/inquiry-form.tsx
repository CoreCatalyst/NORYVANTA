"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Paperclip,
  Send,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatBytes } from "@/lib/utils";

type InquiryType =
  | "CONTACT"
  | "PROJECT_QUOTE"
  | "WEB_MOBILE"
  | "AI_SAAS"
  | "DATA_ANALYTICS"
  | "TENDER_ALERT";

const SERVICE_OPTIONS = [
  "Web Development",
  "Mobile App Development",
  "Custom Software Development",
  "AI & Machine Learning Solutions",
  "SaaS Product Development",
  "Data Analytics & Business Intelligence",
  "Cloud Solutions",
  "API Development & Integration",
  "UI/UX Design",
  "IT Consulting & Digital Transformation",
];

export function InquiryForm({
  defaultType = "CONTACT",
  showProjectFields = false,
  defaultService = "",
  defaultSubject = "",
  sourcePath = "/contact",
  submitLabel = "Submit Inquiry",
}: {
  defaultType?: InquiryType;
  showProjectFields?: boolean;
  defaultService?: string;
  defaultSubject?: string;
  sourcePath?: string;
  submitLabel?: string;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [category, setCategory] = useState(
    defaultType === "WEB_MOBILE"
      ? "Web & Mobile App"
      : defaultType === "AI_SAAS"
        ? "AI & SaaS"
        : defaultType === "DATA_ANALYTICS"
          ? "Data Analytics & BI"
          : "General Business Inquiry"
  );
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState("");
  const [projectName, setProjectName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [serviceRequired, setServiceRequired] = useState(defaultService);
  const [estimatedBudget, setEstimatedBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [uploadedFile, setUploadedFile] = useState<{
    id: string;
    originalName: string;
    sizeBytes: number;
  } | null>(null);
  const [uploading, setUploading] = useState(false);

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "inquiry");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "File upload failed.");
        setStatus("error");
      } else {
        setUploadedFile(data.file);
        setStatus("idle");
      }
    } catch {
      setFeedback("Unable to upload attachment right now.");
      setStatus("error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback("");
    setFieldErrors({});

    // Immediate client-side validation mirroring server Zod rules
    const localErrors: Record<string, string[]> = {};
    if (fullName.trim().length < 2) {
      localErrors.fullName = ["Full name is required (at least 2 characters)."];
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      localErrors.email = ["Please enter a valid email address."];
    }
    const resolvedSubject = subject.trim() || `${category} from ${fullName.trim() || "Website Visitor"}`;
    if (resolvedSubject.length < 3) {
      localErrors.subject = ["Subject must be at least 3 characters."];
    }
    if (message.trim().length < 10) {
      localErrors.message = ["Please share at least 10 characters in your message."];
    }
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setStatus("error");
      setFeedback("Please review the highlighted fields before submitting.");
      return;
    }

    setStatus("submitting");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryType: defaultType,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: company.trim(),
          category,
          subject: resolvedSubject,
          message: message.trim(),
          projectName,
          businessType,
          serviceRequired,
          estimatedBudget,
          timeline,
          attachmentId: uploadedFile?.id || "",
          sourcePath,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please check your inputs and try again.");
        if (data.issues) setFieldErrors(data.issues);
        return;
      }
      setStatus("success");
      setFeedback(data.message || "Your inquiry has been submitted successfully.");
      setFullName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setSubject(defaultSubject);
      setMessage("");
      setProjectName("");
      setBusinessType("");
      setEstimatedBudget("");
      setTimeline("");
      setUploadedFile(null);
    } catch {
      setStatus("error");
      setFeedback("Network error occurred. Please try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="inq-name">Full Name *</Label>
          <Input
            id="inq-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
          />
          {fieldErrors.fullName && (
            <p className="text-xs text-red-700">{fieldErrors.fullName[0]}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-email">Business Email *</Label>
          <Input
            id="inq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
          />
          {fieldErrors.email && (
            <p className="text-xs text-red-700">{fieldErrors.email[0]}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-phone">Phone Number</Label>
          <Input
            id="inq-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-company">Company / Organization</Label>
          <Input
            id="inq-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Organization name"
          />
        </div>
      </div>

      {showProjectFields && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-4">
          <div className="space-y-1.5">
            <Label htmlFor="inq-project">Project Name</Label>
            <Input
              id="inq-project"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., Internal Operations Portal"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inq-biztype">Business Type</Label>
            <select
              id="inq-biztype"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172D42]"
            >
              <option value="">Select type</option>
              <option value="Startup">Startup</option>
              <option value="SME / Growing Business">SME / Growing Business</option>
              <option value="Enterprise">Enterprise</option>
              <option value="Public Sector / Institution">Public Sector / Institution</option>
              <option value="Agency / Partner">Agency / Partner</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inq-service">Service Required</Label>
            <select
              id="inq-service"
              value={serviceRequired}
              onChange={(e) => setServiceRequired(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172D42]"
            >
              <option value="">Select a service</option>
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inq-budget">Estimated Budget Range</Label>
            <select
              id="inq-budget"
              value={estimatedBudget}
              onChange={(e) => setEstimatedBudget(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172D42]"
            >
              <option value="">Prefer to discuss</option>
              <option value="Under $5,000 / ₹4L">Under $5,000 / ₹4L</option>
              <option value="$5,000 – $15,000 / ₹4L – ₹12L">$5,000 – $15,000 / ₹4L – ₹12L</option>
              <option value="$15,000 – $50,000 / ₹12L – ₹40L">$15,000 – $50,000 / ₹12L – ₹40L</option>
              <option value="$50,000+ / ₹40L+">$50,000+ / ₹40L+</option>
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="inq-timeline">Expected Timeline</Label>
            <select
              id="inq-timeline"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172D42]"
            >
              <option value="">Flexible / Exploratory</option>
              <option value="Urgent (2–4 weeks)">Urgent (2–4 weeks)</option>
              <option value="1–3 months">1–3 months</option>
              <option value="3–6 months">3–6 months</option>
              <option value="Long-term partnership (6+ months)">Long-term partnership (6+ months)</option>
            </select>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="inq-category">Inquiry Category</Label>
          <select
            id="inq-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-sm text-[#172D42]"
          >
            <option value="General Business Inquiry">General Business Inquiry</option>
            <option value="Web & Mobile App">Web & Mobile App Development</option>
            <option value="AI & SaaS">AI & SaaS Solutions</option>
            <option value="Data Analytics & BI">Data Analytics & BI</option>
            <option value="Cloud & API Integration">Cloud & API Integration</option>
            <option value="Government Tender Collaboration">Government Tender Collaboration</option>
            <option value="Partnership / Vendor">Partnership / Vendor Inquiry</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-subject">Subject *</Label>
          <Input
            id="inq-subject"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of your inquiry"
          />
          {fieldErrors.subject && (
            <p className="text-xs text-red-700">{fieldErrors.subject[0]}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="inq-message">Project Description / Message *</Label>
        <Textarea
          id="inq-message"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your goals, current challenges, key integrations, or questions..."
          className="min-h-[130px]"
        />
        {fieldErrors.message && (
          <p className="text-xs text-red-700">{fieldErrors.message[0]}</p>
        )}
      </div>

      {showProjectFields && (
        <div className="space-y-2">
          <Label htmlFor="inq-file">Attach Project Brief (optional — PDF, DOC, DOCX, PNG, JPG)</Label>
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="inq-file"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] px-4 text-xs font-semibold text-[#123653] transition-colors hover:bg-[#EBF1F5] cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Paperclip className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
              )}
              <span>{uploading ? "Uploading..." : "Choose File"}</span>
            </label>
            <input
              id="inq-file"
              type="file"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
              onChange={handleFileChange}
              className="sr-only"
              disabled={uploading}
            />
            {uploadedFile && (
              <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900">
                {uploadedFile.originalName} ({formatBytes(uploadedFile.sizeBytes)})
                <button
                  type="button"
                  onClick={() => setUploadedFile(null)}
                  aria-label="Remove attachment"
                  className="hover:text-red-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
            )}
          </div>
        </div>
      )}

      {status === "success" && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}
      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <Button type="submit" size="lg" disabled={status === "submitting" || uploading}>
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitLabel}
          </>
        )}
      </Button>
    </form>
  );
}
