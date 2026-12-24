"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Paperclip, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatBytes } from "@/lib/utils";

export function CareerApplyForm({ jobId, jobTitle }: { jobId: string; jobTitle: string }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [experienceYrs, setExperienceYrs] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [resume, setResume] = useState<{ id: string; originalName: string; sizeBytes: number } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "resume");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Resume upload failed.");
      } else {
        setResume(data.file);
        setStatus("idle");
      }
    } catch {
      setStatus("error");
      setFeedback("Unable to upload resume right now.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");
    try {
      const res = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          fullName,
          email,
          phone,
          location,
          portfolioUrl,
          experienceYrs,
          coverNote,
          resumeFileId: resume?.id || "",
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please review your application details.");
        return;
      }
      setStatus("success");
      setFeedback(data.message || `Application submitted for ${jobTitle}.`);
      setFullName("");
      setEmail("");
      setPhone("");
      setLocation("");
      setPortfolioUrl("");
      setExperienceYrs("");
      setCoverNote("");
      setResume(null);
    } catch {
      setStatus("error");
      setFeedback("Network error occurred. Please try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
          <Label htmlFor="app-name">Full Name *</Label>
          <Input id="app-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="app-email">Email Address *</Label>
          <Input id="app-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="app-phone">Phone Number *</Label>
          <Input id="app-phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="app-exp">Years of Experience</Label>
          <Input id="app-exp" value={experienceYrs} onChange={(e) => setExperienceYrs(e.target.value)} placeholder="e.g., 4 years" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="app-loc">Current Location</Label>
          <Input id="app-loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="app-portfolio">Portfolio / GitHub / LinkedIn URL</Label>
          <Input id="app-portfolio" type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://..." />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="app-note">Cover Note / Relevant Experience *</Label>
        <Textarea
          id="app-note"
          required
          value={coverNote}
          onChange={(e) => setCoverNote(e.target.value)}
          placeholder="Briefly highlight relevant projects, skills, and availability..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="app-resume">Upload Resume / CV (PDF, DOC, DOCX — max 10 MB)</Label>
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="app-resume"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E5EAF0] bg-white px-4 text-xs font-semibold text-[#123653] hover:bg-[#EBF1F5] cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Paperclip className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
            )}
            <span>{uploading ? "Uploading..." : "Attach Resume"}</span>
          </label>
          <input
            id="app-resume"
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={onUpload}
            className="sr-only"
            disabled={uploading}
          />
          {resume && (
            <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900">
              {resume.originalName} ({formatBytes(resume.sizeBytes)})
              <button
                type="button"
                onClick={() => setResume(null)}
                aria-label="Remove resume"
                className="cursor-pointer hover:text-red-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </span>
          )}
        </div>
      </div>

      {status === "success" && (
        <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}
      {status === "error" && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      <Button type="submit" disabled={status === "submitting" || uploading}>
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Submitting Application...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            Submit Application
          </>
        )}
      </Button>
    </form>
  );
}
