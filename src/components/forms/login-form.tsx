"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const OAUTH_ERROR_LABELS: Record<string, string> = {
  google_not_configured: "Google OAuth credentials are not configured yet.",
  google_not_linked:
    "This Google account is not linked to an authorized admin account. Sign in with local credentials and link Google in Security Settings.",
  not_authorized: "This account does not have administrative privileges.",
  oauth_cancelled: "Google sign-in was cancelled.",
  invalid_or_expired_state: "OAuth session expired. Please try again.",
  otp_delivery_unavailable: "Two-step OTP email delivery is currently unavailable (SMTP not configured).",
  oauth_callback_failed: "Unable to complete Google sign-in.",
};

export function LoginForm({
  redirectTo = "/admin",
  mode = "admin",
  googleOAuthConfigured = false,
  smtpConfigured = false,
  initialStep = "login",
  oauthError,
}: {
  redirectTo?: string;
  mode?: "admin" | "client";
  googleOAuthConfigured?: boolean;
  smtpConfigured?: boolean;
  initialStep?: "login" | "2fa";
  oauthError?: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [view, setView] = useState<"login" | "2fa" | "forgot">(initialStep);
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(oauthError ? OAUTH_ERROR_LABELS[oauthError] || "OAuth sign-in failed." : "");
  const [info, setInfo] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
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

      if (data.requiresTwoFactor) {
        setInfo(data.message || "Enter the 6-digit OTP sent to your email.");
        setView("2fa");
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

  async function onVerify2fa(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify-2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid verification code.");
        return;
      }
      router.push(data.redirectTo || redirectTo);
      router.refresh();
    } catch {
      setError("Unable to verify OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function onRequestForgotOtp(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send recovery OTP.");
        return;
      }
      setForgotOtpSent(true);
      setInfo(data.message);
    } catch {
      setError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  }

  async function onResetPassword(e: FormEvent) {
    e.preventDefault();
    if (resetPassword !== resetConfirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset",
          email,
          otp,
          newPassword: resetPassword,
          confirmPassword: resetConfirm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Password reset failed.");
        return;
      }
      setInfo(data.message);
      setForgotOtpSent(false);
      setOtp("");
      setResetPassword("");
      setResetConfirm("");
      setPassword("");
      setView("login");
    } catch {
      setError("Unable to reset password.");
    } finally {
      setLoading(false);
    }
  }

  if (view === "2fa") {
    return (
      <form onSubmit={onVerify2fa} className="space-y-4">
        <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3 text-xs text-[#123653]">
          Enter the 6-digit two-step verification code sent to your registered email address (valid for 5 minutes).
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="auth-2fa-otp">Verification Code</Label>
          <Input
            id="auth-2fa-otp"
            required
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="000000"
          />
        </div>
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <KeyRound className="h-4 w-4" aria-hidden="true" />}
          Verify &amp; Sign In
        </Button>
        <button
          type="button"
          onClick={() => {
            setView("login");
            setOtp("");
            setError("");
          }}
          className="w-full text-center text-xs font-semibold text-[#52606F] hover:text-[#123653] cursor-pointer"
        >
          Back to Sign In
        </button>
      </form>
    );
  }

  if (view === "forgot") {
    return (
      <div className="space-y-4">
        {!smtpConfigured && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            SMTP email delivery is not configured yet in <code className="font-mono">.env</code>. Recovery OTPs cannot be sent until SMTP credentials are set.
          </div>
        )}
        {!forgotOtpSent ? (
          <form onSubmit={onRequestForgotOtp} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="forgot-email">Registered Email Address</Label>
              <Input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@noryvanta.example"
              />
            </div>
            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Send Recovery OTP
            </Button>
          </form>
        ) : (
          <form onSubmit={onResetPassword} className="space-y-3">
            {info && (
              <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{info}</span>
              </div>
            )}
            <Input
              required
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <Input
              required
              type="password"
              placeholder="New password (min 10 chars, A-Z, a-z, 0-9)"
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
            />
            <Input
              required
              type="password"
              placeholder="Confirm new password"
              value={resetConfirm}
              onChange={(e) => setResetConfirm(e.target.value)}
            />
            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Reset Password &amp; Revoke Sessions
            </Button>
          </form>
        )}
        <button
          type="button"
          onClick={() => {
            setView("login");
            setForgotOtpSent(false);
            setError("");
            setInfo("");
          }}
          className="w-full text-center text-xs font-semibold text-[#52606F] hover:text-[#123653] cursor-pointer"
        >
          Back to Sign In
        </button>
      </div>
    );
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
          <div className="flex items-center justify-between">
            <Label htmlFor="auth-password">Password</Label>
            {tab === "login" && (
              <button
                type="button"
                onClick={() => {
                  setView("forgot");
                  setError("");
                  setInfo("");
                }}
                className="text-[11px] font-semibold text-[#0E7886] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            )}
          </div>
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

        {info && (
          <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{info}</span>
          </div>
        )}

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

      {mode === "admin" && (
        <div className="space-y-2 border-t border-[#E5EAF0] pt-4">
          {googleOAuthConfigured ? (
            <a
              href="/api/auth/oauth/google?intent=login&redirect=/admin"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#E5EAF0] bg-white text-xs font-semibold text-[#123653] hover:bg-[#F5F8FA] transition-colors"
            >
              Sign in with Google (Linked Admin Account)
            </a>
          ) : (
            <p className="text-center text-[11px] text-[#52606F]">
              Google OAuth sign-in is disabled until <code className="font-mono">GOOGLE_CLIENT_ID</code> and <code className="font-mono">GOOGLE_CLIENT_SECRET</code> are configured.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
