"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({
  redirectTo = "/admin",
  mode = "admin",
}: {
  redirectTo?: string;
  mode?: "admin" | "client";
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint =
        mode === "client" && tab === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "client" && tab === "register"
          ? { name, companyName, email, password, website: honeypot }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }

      if (mode === "admin") {
        const staffRoles = [
          "SUPER_ADMIN",
          "DIRECTOR",
          "ADMIN",
          "TENDER_MANAGER",
          "TENDER_EXECUTIVE",
          "FINANCE_MANAGER",
          "DOCUMENT_MANAGER",
          "EDITOR",
          "VIEWER",
        ];
        if (!staffRoles.includes(data.user?.role)) {
          await fetch("/api/auth/logout", { method: "POST" });
          setError("This account does not have administrative access.");
          return;
        }
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {mode === "client" && (
        <div className="grid grid-cols-2 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-1">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setError("");
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === "login" ? "bg-white text-[#123653] shadow-sm" : "text-[#52606F]"
            }`}
          >
            Client Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setError("");
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === "register" ? "bg-white text-[#123653] shadow-sm" : "text-[#52606F]"
            }`}
          >
            Create Account
          </button>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />

        {mode === "client" && tab === "register" && (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="auth-name">Full Name</Label>
              <Input
                id="auth-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="auth-company">Company Name</Label>
              <Input
                id="auth-company"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Your organization"
              />
            </div>
          </>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="auth-email">Email Address</Label>
          <Input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={mode === "admin" ? "admin@noryvanta.example" : "you@company.com"}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="auth-password">Password</Label>
          <Input
            id="auth-password"
            type="password"
            required
            autoComplete={tab === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={tab === "register" ? "Min 10 chars, 1 uppercase, 1 number" : "Enter password"}
          />
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Please wait...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" aria-hidden="true" />
              {mode === "client" && tab === "register" ? "Create Client Account" : "Sign In Securely"}
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
