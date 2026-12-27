"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  Mail,
  Monitor,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/utils";

interface SecurityState {
  account: {
    id: string;
    email: string;
    username: string | null;
    name: string;
    role: string;
    hasLocalPassword: boolean;
    twoFactorEmailEnabled: boolean;
    passwordChangedAt: string | null;
    lastLoginAt: string | null;
    createdAt: string;
  };
  oauthAccounts: {
    id: string;
    provider: string;
    providerEmail: string;
    providerEmailVerified: boolean;
    displayName: string | null;
    lastUsedAt: string | null;
    createdAt: string;
  }[];
  pendingEmailChange: {
    newEmail: string;
    newUsername: string | null;
    currentVerifiedAt: string | null;
    newVerifiedAt: string | null;
    expiresAt: string;
  } | null;
  sessions: {
    id: string;
    isCurrent: boolean;
    authMethod: string;
    ipAddress: string | null;
    userAgent: string | null;
    lastActiveAt: string;
    expiresAt: string;
    createdAt: string;
  }[];
  loginEvents: {
    id: string;
    method: string;
    success: boolean;
    reason: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: string;
  }[];
  securityLogs: {
    id: string;
    action: string;
    entityType: string;
    ipAddress: string | null;
    createdAt: string;
  }[];
  capabilities: {
    smtpConfigured: boolean;
    smtpDiagnostics?: {
      configured: boolean;
      provider: "brevo" | "custom" | "unconfigured";
      port: number | null;
      tlsMode: string;
      fromAddress: string | null;
      senderDomain: string | null;
      authConfigured: boolean;
      missing: string[];
    };
    googleOAuthConfigured: boolean;
    googleRedirectUri?: string;
    googleOAuthDiagnostics?: {
      configured: boolean;
      redirectUri: string;
      expectedLocalRedirectUri: string;
      expectedProdRedirectUri: string;
      scopes: string[];
      pkceMethod: string;
      autoEmailLinkEnabled: boolean;
      missing: string[];
    };
  };
}

export function AdminSecurityPanel() {
  const router = useRouter();
  const [state, setState] = useState<SecurityState | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);

  // Email / Username Change State
  const [emailForm, setEmailForm] = useState({
    newEmail: "",
    newUsername: "",
    currentPassword: "",
    currentOtp: "",
    newOtp: "",
  });

  // Password Change State
  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwdOtpSent, setPwdOtpSent] = useState(false);

  // Two-Step Verification State
  const [twoFaPassword, setTwoFaPassword] = useState("");
  const [twoFaOtp, setTwoFaOtp] = useState("");
  const [twoFaOtpSent, setTwoFaOtpSent] = useState(false);

  // OAuth Unlink State
  const [unlinkPassword, setUnlinkPassword] = useState("");

  const notify = (kind: "ok" | "err", msg: string) => {
    setToast({ kind, msg });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/security", { cache: "no-store" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setToast({ kind: "err", msg: d.error || "Unable to load security settings." });
        return;
      }
      const data = (await res.json()) as SecurityState;
      setState(data);
    } catch {
      setToast({ kind: "err", msg: "Network error loading security settings." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/security", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          setToast({ kind: "err", msg: d.error || "Unable to load security settings." });
          return;
        }
        const data = (await res.json()) as SecurityState;
        if (active) setState(data);
      })
      .catch(() => {
        if (active) setToast({ kind: "err", msg: "Network error loading security settings." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function postJson(url: string, body: unknown, okMsg?: string): Promise<boolean> {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify("err", data.error || "Request failed.");
        return false;
      }
      if (data.signedOut) {
        router.push("/admin/login");
        router.refresh();
        return true;
      }
      notify("ok", okMsg || data.message || "Updated.");
      await load();
      return true;
    } catch {
      notify("err", "Network error communicating with server.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (loading && !state) {
    return (
      <div className="rounded-2xl border border-[#E5EAF0] bg-white p-8 flex items-center gap-2 text-sm text-[#52606F]">
        <Loader2 className="h-4 w-4 animate-spin text-[#0E7886]" aria-hidden="true" />
        Loading Admin Account &amp; Security Settings...
      </div>
    );
  }

  if (!state) return null;

  const googleLinked = state.oauthAccounts.find((o) => o.provider === "GOOGLE");
  const pending = state.pendingEmailChange;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#123653]">
            Admin Account &amp; Security Settings
          </h2>
          <p className="text-xs text-[#52606F]">
            Manage email/username changes, OTP-verified password updates, OAuth links, two-step verification, and active sessions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={state.capabilities.smtpConfigured ? "success" : "warning"}>
            SMTP OTP: {state.capabilities.smtpConfigured ? "Configured" : "Not Configured"}
          </Badge>
          <Badge variant={state.capabilities.googleOAuthConfigured ? "success" : "neutral"}>
            Google OAuth: {state.capabilities.googleOAuthConfigured ? "Configured" : "Not Configured"}
          </Badge>
        </div>
      </div>

      {toast && (
        <div
          role={toast.kind === "err" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs ${
            toast.kind === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {toast.kind === "ok" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {!state.capabilities.smtpConfigured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">SMTP Email Delivery Pending Configuration</p>
            <p className="mt-0.5 text-amber-900">
              OTP-protected actions (email change, password change, password recovery, and 2FA toggle) require real SMTP delivery. Set <code className="font-mono">SMTP_HOST</code>, <code className="font-mono">SMTP_PORT</code>, <code className="font-mono">SMTP_USER</code>, <code className="font-mono">SMTP_PASSWORD</code>, and <code className="font-mono">SMTP_FROM</code> in <code className="font-mono">.env</code>. No hardcoded or bypass OTP exists.
            </p>
          </div>
        </div>
      )}

      {/* Integration Diagnostics (non-secret) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#123653]">SMTP Delivery Diagnostics</span>
            <Badge variant={state.capabilities.smtpConfigured ? "success" : "warning"}>
              {state.capabilities.smtpDiagnostics?.provider === "brevo"
                ? "Brevo"
                : state.capabilities.smtpConfigured
                  ? "Custom SMTP"
                  : "Unconfigured"}
            </Badge>
          </div>
          <p className="text-[#52606F]">
            Sender: <code className="font-mono text-[#123653]">{state.capabilities.smtpDiagnostics?.fromAddress || "Not set"}</code>
            {state.capabilities.smtpDiagnostics?.port ? ` · Port ${state.capabilities.smtpDiagnostics.port}` : ""}
            {state.capabilities.smtpDiagnostics?.tlsMode ? ` · ${state.capabilities.smtpDiagnostics.tlsMode}` : ""}
          </p>
          {state.capabilities.smtpDiagnostics && state.capabilities.smtpDiagnostics.missing.length > 0 && (
            <p className="text-amber-900">
              Missing env keys: <code className="font-mono">{state.capabilities.smtpDiagnostics.missing.join(", ")}</code>
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#E5EAF0] bg-[#F5F8FA] p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#123653]">Google OAuth Diagnostics</span>
            <Badge variant={state.capabilities.googleOAuthConfigured ? "success" : "neutral"}>
              {state.capabilities.googleOAuthConfigured ? "Ready" : "Disabled"}
            </Badge>
          </div>
          <p className="text-[#52606F]">
            PKCE: <code className="font-mono text-[#123653]">{state.capabilities.googleOAuthDiagnostics?.pkceMethod || "S256"}</code>
            {" · "}Scopes: <code className="font-mono text-[#123653]">{(state.capabilities.googleOAuthDiagnostics?.scopes || ["openid", "email", "profile"]).join(" ")}</code>
            {" · "}Auto-link: <strong className="text-[#123653]">Disabled</strong>
          </p>
          {state.capabilities.googleOAuthDiagnostics && state.capabilities.googleOAuthDiagnostics.missing.length > 0 && (
            <p className="text-[#52606F]">
              Missing env keys: <code className="font-mono">{state.capabilities.googleOAuthDiagnostics.missing.join(", ")}</code>
            </p>
          )}
        </div>
      </div>

      {/* 1. Account Information */}
      <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
        <h3 className="text-base font-bold text-[#123653] flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
          1. Account Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="rounded-xl bg-[#F5F8FA] p-3 border border-[#E5EAF0]">
            <p className="text-[#52606F]">Name</p>
            <p className="font-bold text-[#123653] mt-0.5">{state.account.name}</p>
          </div>
          <div className="rounded-xl bg-[#F5F8FA] p-3 border border-[#E5EAF0]">
            <p className="text-[#52606F]">Email</p>
            <p className="font-bold text-[#123653] mt-0.5 break-all">{state.account.email}</p>
          </div>
          <div className="rounded-xl bg-[#F5F8FA] p-3 border border-[#E5EAF0]">
            <p className="text-[#52606F]">Username</p>
            <p className="font-bold text-[#123653] mt-0.5">{state.account.username || "Not set"}</p>
          </div>
          <div className="rounded-xl bg-[#F5F8FA] p-3 border border-[#E5EAF0]">
            <p className="text-[#52606F]">Role &amp; Auth</p>
            <p className="font-bold text-[#123653] mt-0.5">
              {state.account.role} · {state.account.hasLocalPassword ? "Local Password" : "OAuth Only"}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F8FA] p-3 border border-[#E5EAF0]">
            <p className="text-[#52606F]">Last Login</p>
            <p className="font-semibold text-[#172D42] mt-0.5">
              {state.account.lastLoginAt ? formatDate(state.account.lastLoginAt) : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F8FA] p-3 border border-[#E5EAF0]">
            <p className="text-[#52606F]">Password Updated</p>
            <p className="font-semibold text-[#172D42] mt-0.5">
              {state.account.passwordChangedAt ? formatDate(state.account.passwordChangedAt) : "Not changed since seed"}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Change Username / Email + 3. Change Local Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2. Email / Username Change */}
        <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#123653] flex items-center gap-2">
            <Mail className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
            2. Change Username / Email
          </h3>
          <p className="text-xs text-[#52606F]">
            Dual-OTP protected: verify ownership of your current email first, then verify a separate OTP sent to your new email before any update occurs.
          </p>

          {!pending ? (
            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                await postJson("/api/admin/security/email-change", {
                  action: "request_current_otp",
                  newEmail: emailForm.newEmail,
                  newUsername: emailForm.newUsername || undefined,
                  currentPassword: emailForm.currentPassword || undefined,
                });
              }}
              className="space-y-3"
            >
              <div className="space-y-1">
                <Label htmlFor="sec-new-email">New Email Address * <span className="font-normal text-[#52606F]">(keep current email to update username only)</span></Label>
                <Input
                  id="sec-new-email"
                  type="email"
                  required
                  value={emailForm.newEmail}
                  onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sec-new-username">New Username (optional)</Label>
                <Input
                  id="sec-new-username"
                  placeholder="3-32 chars (letters, digits, ._-)"
                  value={emailForm.newUsername}
                  onChange={(e) => setEmailForm({ ...emailForm, newUsername: e.target.value })}
                />
              </div>
              {state.account.hasLocalPassword && (
                <div className="space-y-1">
                  <Label htmlFor="sec-email-curpwd">Current Password (re-auth) *</Label>
                  <Input
                    id="sec-email-curpwd"
                    type="password"
                    required
                    value={emailForm.currentPassword}
                    onChange={(e) => setEmailForm({ ...emailForm, currentPassword: e.target.value })}
                  />
                </div>
              )}
              <Button type="submit" disabled={busy}>
                Send OTP to Current Email
              </Button>
            </form>
          ) : !pending.currentVerifiedAt ? (
            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                await postJson("/api/admin/security/email-change", {
                  action: "verify_current_and_send_new",
                  otp: emailForm.currentOtp,
                });
              }}
              className="space-y-3 rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4"
            >
              <p className="text-xs font-medium text-[#123653]">
                Step 2 of 3: Verify OTP sent to <strong>{state.account.email}</strong> (pending target: <strong>{pending.newEmail}</strong>).
              </p>
              <Input
                required
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit OTP from current email"
                value={emailForm.currentOtp}
                onChange={(e) => setEmailForm({ ...emailForm, currentOtp: e.target.value })}
              />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy}>Verify &amp; Send OTP to New Email</Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => postJson("/api/admin/security/email-change", { action: "cancel" })}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                if (!window.confirm(`Confirm changing your account email to ${pending.newEmail}?`)) return;
                const ok = await postJson("/api/admin/security/email-change", {
                  action: "confirm_new_email",
                  otp: emailForm.newOtp,
                });
                if (ok) {
                  setEmailForm({ newEmail: "", newUsername: "", currentPassword: "", currentOtp: "", newOtp: "" });
                }
              }}
              className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
            >
              <p className="text-xs font-medium text-emerald-950">
                Step 3 of 3: Enter the separate 6-digit OTP sent to <strong>{pending.newEmail}</strong>.
              </p>
              <Input
                required
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit OTP from new email"
                value={emailForm.newOtp}
                onChange={(e) => setEmailForm({ ...emailForm, newOtp: e.target.value })}
              />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy}>Confirm Email Change</Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => postJson("/api/admin/security/email-change", { action: "cancel" })}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* 3. Change Local Password */}
        <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#123653] flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
            3. Change Local Admin Password
          </h3>
          <p className="text-xs text-[#52606F]">
            Requires current password re-authentication and single-use email OTP. Other active sessions are revoked immediately on change.
          </p>

          {!state.account.hasLocalPassword ? (
            <p className="text-xs rounded-xl bg-[#F5F8FA] border border-[#E5EAF0] p-3 text-[#52606F]">
              This account uses OAuth-only sign-in. Use Forgot Password on the login page to configure a separate local NORYVANTA password.
            </p>
          ) : (
            <form
              onSubmit={async (e: FormEvent) => {
                e.preventDefault();
                if (pwdForm.newPassword !== pwdForm.confirmPassword) {
                  notify("err", "New passwords do not match.");
                  return;
                }
                if (!window.confirm("Change your password and revoke all other active sessions?")) return;
                const ok = await postJson(
                  "/api/auth/change-password",
                  pwdForm,
                  "Password updated and other sessions revoked."
                );
                if (ok) {
                  setPwdForm({ currentPassword: "", otp: "", newPassword: "", confirmPassword: "" });
                  setPwdOtpSent(false);
                }
              }}
              className="space-y-3"
            >
              <div className="space-y-1">
                <Label htmlFor="sec-pwd-cur">Current Password *</Label>
                <Input
                  id="sec-pwd-cur"
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busy || !pwdForm.currentPassword}
                  onClick={async () => {
                    const ok = await postJson(
                      "/api/admin/security/password-otp",
                      { currentPassword: pwdForm.currentPassword }
                    );
                    if (ok) setPwdOtpSent(true);
                  }}
                >
                  {pwdOtpSent ? "Resend Verification OTP" : "Send Verification OTP"}
                </Button>
                <span className="text-[11px] text-[#52606F]">Expires in 5 minutes (60s cooldown)</span>
              </div>
              <div className="space-y-1">
                <Label htmlFor="sec-pwd-otp">6-Digit Email OTP *</Label>
                <Input
                  id="sec-pwd-otp"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter OTP from email"
                  value={pwdForm.otp}
                  onChange={(e) => setPwdForm({ ...pwdForm, otp: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="sec-pwd-new">New Password *</Label>
                  <Input
                    id="sec-pwd-new"
                    type="password"
                    required
                    placeholder="Min 10 chars, upper, lower, digit"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sec-pwd-confirm">Confirm New Password *</Label>
                  <Input
                    id="sec-pwd-confirm"
                    type="password"
                    required
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                  />
                </div>
              </div>
              <Button type="submit" disabled={busy}>
                Update Password
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* 4. OAuth Connections + 5. Two-Step Verification */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#123653] flex items-center gap-2">
            <Link2 className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
            4. OAuth Connections (Google)
          </h3>
          <p className="text-xs text-[#52606F]">
            OAuth credentials belong to Google — NORYVANTA never collects or stores your Google password or OAuth tokens. Automatic email-based linking is disabled to prevent account takeover.
          </p>

          {googleLinked ? (
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#123653]">Google Account Linked</p>
                  <p className="text-[#52606F]">{googleLinked.providerEmail}</p>
                </div>
                <Badge variant="success">Verified</Badge>
              </div>
              {state.account.hasLocalPassword ? (
                <div className="flex flex-wrap gap-2 items-center pt-1">
                  <Input
                    type="password"
                    placeholder="Current password to unlink"
                    value={unlinkPassword}
                    onChange={(e) => setUnlinkPassword(e.target.value)}
                    className="h-9 max-w-[240px] bg-white"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy || !unlinkPassword}
                    onClick={async () => {
                      if (!window.confirm("Unlink your Google account?")) return;
                      const ok = await postJson("/api/admin/security/oauth/unlink", {
                        provider: "GOOGLE",
                        currentPassword: unlinkPassword,
                      });
                      if (ok) setUnlinkPassword("");
                    }}
                  >
                    Unlink Google
                  </Button>
                </div>
              ) : (
                <p className="text-amber-900">
                  Unlinking is disabled until a local NORYVANTA password is configured.
                </p>
              )}
            </div>
          ) : state.capabilities.googleOAuthConfigured ? (
            <a
              href="/api/auth/oauth/google?intent=link&redirect=/admin"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-[#123653] px-4 text-xs font-semibold text-white hover:bg-[#1a4b73]"
            >
              Link Google Account
            </a>
          ) : (
            <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3 text-xs text-[#52606F] space-y-1.5">
              <p>
                Google OAuth is ready in code but awaiting <code className="font-mono">GOOGLE_CLIENT_ID</code> and <code className="font-mono">GOOGLE_CLIENT_SECRET</code> in <code className="font-mono">.env</code>.
              </p>
              {state.capabilities.googleRedirectUri && (
                <p>
                  Authorized Redirect URI: <code className="font-mono break-all text-[#123653]">{state.capabilities.googleRedirectUri}</code>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#123653] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
            5. Two-Step Verification (Email OTP)
          </h3>
          <div className="flex items-center justify-between rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3.5 text-xs">
            <span>Status</span>
            <Badge variant={state.account.twoFactorEmailEnabled ? "success" : "neutral"}>
              {state.account.twoFactorEmailEnabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
          <div className="space-y-2.5">
            {state.account.hasLocalPassword && (
              <Input
                type="password"
                placeholder="Current password (re-auth)"
                value={twoFaPassword}
                onChange={(e) => setTwoFaPassword(e.target.value)}
              />
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busy || !state.capabilities.smtpConfigured}
                onClick={async () => {
                  const ok = await postJson("/api/admin/security/2fa", {
                    action: "request_otp",
                    currentPassword: twoFaPassword || undefined,
                  });
                  if (ok) setTwoFaOtpSent(true);
                }}
              >
                {twoFaOtpSent ? "Resend OTP" : "Send Verification OTP"}
              </Button>
            </div>
            <Input
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit OTP"
              value={twoFaOtp}
              onChange={(e) => setTwoFaOtp(e.target.value)}
            />
            <Button
              type="button"
              disabled={busy || twoFaOtp.length !== 6}
              onClick={async () => {
                const next = !state.account.twoFactorEmailEnabled;
                if (!window.confirm(`${next ? "Enable" : "Disable"} Email OTP two-step verification?`)) return;
                const ok = await postJson("/api/admin/security/2fa", {
                  action: "update",
                  enabled: next,
                  otp: twoFaOtp,
                  currentPassword: twoFaPassword || undefined,
                });
                if (ok) {
                  setTwoFaOtp("");
                  setTwoFaPassword("");
                  setTwoFaOtpSent(false);
                }
              }}
            >
              {state.account.twoFactorEmailEnabled ? "Disable 2-Step Verification" : "Enable 2-Step Verification"}
            </Button>
          </div>
        </div>
      </div>

      {/* 6. Active Sessions */}
      <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#123653] flex items-center gap-2">
            <Monitor className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
            6. Active Sessions ({state.sessions.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => {
                if (window.confirm("Revoke all other active sessions on other devices?")) {
                  postJson("/api/admin/security/sessions/revoke", { allOther: true }, "Other sessions revoked.");
                }
              }}
            >
              Revoke Other Sessions
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => {
                if (window.confirm("Log out from ALL devices including this browser?")) {
                  postJson("/api/admin/security/sessions/revoke", { allDevices: true });
                }
              }}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Logout All Devices
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5EAF0] text-[#52606F]">
              <tr>
                <th className="py-2 pr-3 font-semibold">Device / Agent</th>
                <th className="py-2 pr-3 font-semibold">Method</th>
                <th className="py-2 pr-3 font-semibold">IP</th>
                <th className="py-2 pr-3 font-semibold">Created</th>
                <th className="py-2 pr-3 font-semibold">Expires</th>
                <th className="py-2 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {state.sessions.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-3 max-w-[260px] truncate text-[#123653]">
                    {s.isCurrent && <Badge variant="teal" className="mr-1.5">Current</Badge>}
                    {s.userAgent || "Unknown client"}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[#52606F]">{s.authMethod}</td>
                  <td className="py-2.5 pr-3 text-[#52606F]">{s.ipAddress || "—"}</td>
                  <td className="py-2.5 pr-3 text-[#52606F] whitespace-nowrap">{formatDate(s.createdAt)}</td>
                  <td className="py-2.5 pr-3 text-[#52606F] whitespace-nowrap">{formatDate(s.expiresAt)}</td>
                  <td className="py-2.5">
                    {!s.isCurrent && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm("Revoke this session?")) {
                            postJson("/api/admin/security/sessions/revoke", { sessionId: s.id }, "Session revoked.");
                          }
                        }}
                      >
                        Revoke
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7. Login History & 8. Security Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
          <h3 className="text-base font-bold text-[#123653] flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
            7. Login History
          </h3>
          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5EAF0] text-[#52606F]">
                <tr>
                  <th className="py-2 pr-2 font-semibold">Time</th>
                  <th className="py-2 pr-2 font-semibold">Method</th>
                  <th className="py-2 pr-2 font-semibold">Result</th>
                  <th className="py-2 font-semibold">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {state.loginEvents.length === 0 ? (
                  <tr><td colSpan={4} className="py-4 text-[#52606F]">No login events recorded yet.</td></tr>
                ) : state.loginEvents.map((e) => (
                  <tr key={e.id}>
                    <td className="py-2 pr-2 text-[#52606F] whitespace-nowrap">{formatDate(e.createdAt)}</td>
                    <td className="py-2 pr-2 font-mono">{e.method}</td>
                    <td className="py-2 pr-2">
                      <Badge variant={e.success ? "success" : "danger"}>
                        {e.success ? "Success" : e.reason || "Failed"}
                      </Badge>
                    </td>
                    <td className="py-2 text-[#52606F]">{e.ipAddress || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-3">
          <h3 className="text-base font-bold text-[#123653] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0E7886]" aria-hidden="true" />
            8. Security Activity
          </h3>
          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5EAF0] text-[#52606F]">
                <tr>
                  <th className="py-2 pr-2 font-semibold">Time</th>
                  <th className="py-2 pr-2 font-semibold">Event</th>
                  <th className="py-2 font-semibold">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF0]">
                {state.securityLogs.length === 0 ? (
                  <tr><td colSpan={3} className="py-4 text-[#52606F]">No security events recorded yet.</td></tr>
                ) : state.securityLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-2 text-[#52606F] whitespace-nowrap">{formatDate(l.createdAt)}</td>
                    <td className="py-2 pr-2 font-mono font-semibold text-[#123653]">{l.action}</td>
                    <td className="py-2 text-[#52606F]">{l.ipAddress || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
