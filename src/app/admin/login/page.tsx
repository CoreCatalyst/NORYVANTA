import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { LoginForm } from "@/components/forms/login-form";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { isGoogleOAuthConfigured } from "@/lib/oauth";
import { isSmtpConfigured } from "@/lib/mailer";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; oauthError?: string }>;
}) {
  const user = await getCurrentUser();
  if (user && isStaffRole(user.role)) {
    redirect("/admin");
  }

  const sp = await searchParams;

  return (
    <div className="min-h-[75vh] bg-[#F5F8FA] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[#E5EAF0] bg-white p-8 shadow-[0_12px_32px_-16px_rgba(18,54,83,0.14)] space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo variant="full" size="md" />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#123653]/5 px-3 py-1 text-[11px] font-semibold text-[#123653]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
            Protected Administration Console
          </div>
          <h1 className="text-2xl font-extrabold text-[#123653]">Admin Sign In</h1>
          <p className="text-xs text-[#52606F]">
            Role-based access, revocable HttpOnly sessions, PKCE OAuth support, OTP verification, and audit logging.
          </p>
        </div>

        <LoginForm
          mode="admin"
          redirectTo="/admin"
          googleOAuthConfigured={isGoogleOAuthConfigured()}
          smtpConfigured={isSmtpConfigured()}
          initialStep={sp.step === "2fa" ? "2fa" : "login"}
          oauthError={sp.oauthError}
        />

        <div className="rounded-xl border border-[#E5EAF0] bg-[#F5F8FA] p-3.5 text-[11px] leading-relaxed text-[#52606F]">
          Backed by Docker PostgreSQL 18 (<code className="font-mono">docker compose up -d postgres</code>). Apply schema with{" "}
          <code className="font-mono">npx prisma migrate deploy</code> and initialize accounts via{" "}
          <code className="font-mono">npx prisma db seed</code>.
        </div>

        <p className="text-center text-xs text-[#52606F]">
          <Link href="/" className="font-semibold text-[#0E7886] hover:underline">
            Return to Public Website
          </Link>
        </p>
      </div>
    </div>
  );
}
