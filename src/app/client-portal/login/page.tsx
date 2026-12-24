import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UserRound } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { LoginForm } from "@/components/forms/login-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Client Portal Login",
  robots: { index: false, follow: false },
};

export default async function ClientLoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/client-portal");
  }

  return (
    <div className="min-h-[75vh] bg-[#F5F8FA] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[#E5EAF0] bg-white p-8 shadow-[0_12px_32px_-16px_rgba(18,54,83,0.14)] space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo variant="full" size="md" />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1597A8]/10 px-3 py-1 text-[11px] font-semibold text-[#0E7886]">
            <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
            Future-Ready Client Portal
          </div>
          <h1 className="text-2xl font-extrabold text-[#123653]">Client Portal</h1>
          <p className="text-xs text-[#52606F]">
            Track project milestones, review shared documents, and raise support tickets securely.
          </p>
        </div>

        <LoginForm mode="client" redirectTo="/client-portal" />

        <p className="text-center text-xs text-[#52606F]">
          Staff member?{" "}
          <Link href="/admin/login" className="font-semibold text-[#0E7886] hover:underline">
            Admin Console Login
          </Link>
        </p>
      </div>
    </div>
  );
}
