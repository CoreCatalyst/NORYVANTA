"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ClientTicketForm() {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setFeedback("");
    try {
      const res = await fetch("/api/client/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, priority, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Could not submit ticket.");
        return;
      }
      setStatus("success");
      setFeedback("Support ticket created successfully.");
      setSubject("");
      setMessage("");
      router.refresh();
    } catch {
      setStatus("error");
      setFeedback("Network error.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 space-y-1">
          <Label htmlFor="t-subj">Subject</Label>
          <Input id="t-subj" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Brief summary of request" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="t-prio">Priority</Label>
          <select
            id="t-prio"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="flex h-11 w-full rounded-xl border border-[#E5EAF0] bg-white px-3 text-sm text-[#172D42]"
          >
            <option value="Low">Low</option>
            <option value="Normal">Normal</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="t-msg">Details</Label>
        <Textarea id="t-msg" required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your question or issue..." className="min-h-[92px]" />
      </div>
      {status === "success" && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {feedback}
        </p>
      )}
      {status === "error" && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4" aria-hidden="true" /> {feedback}
        </p>
      )}
      <Button type="submit" size="sm" disabled={status === "saving"}>
        {status === "saving" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
        Submit Support Request
      </Button>
    </form>
  );
}
