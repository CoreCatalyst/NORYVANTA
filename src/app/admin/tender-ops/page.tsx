import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getRolePermissions } from "@/lib/permissions";
import { TenderOpsWorkspace } from "@/components/dashboard/tender-ops-workspace";

export const metadata: Metadata = {
  title: "Tender Participation System",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function TenderOpsPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/admin/login");
  }

  let payload: Parameters<typeof TenderOpsWorkspace>[0]["data"] | null = null;
  try {
    const [profile, tenders, vaultDocs, notifications, rfps] = await Promise.all([
    prisma.companyEligibilityProfile.findUnique({ where: { id: "default" } }),
    prisma.governmentTender.findMany({
      orderBy: { closingDate: "asc" },
      include: {
        evaluations: { orderBy: { createdAt: "desc" } },
        checklistItems: { orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.vaultDocument.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        file: {
          select: { id: true, originalName: true, sizeBytes: true, isEncrypted: true, scanStatus: true },
        },
      },
    }),
    prisma.tenderNotification.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
    prisma.procurementNotice.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { inquiries: true } } },
    }),
  ]);

  const visibleVault = vaultDocs
    .filter((d) => d.accessRoles.includes(user.role))
    .map((d) => ({
      id: d.id,
      title: d.title,
      category: d.category,
      version: d.version,
      status: d.status,
      isConfidential: d.isConfidential,
      expiresAt: d.expiresAt ? d.expiresAt.toISOString() : null,
      referenceNote: d.referenceNote,
      uploadedBy: d.uploadedBy,
      fileId: d.fileId,
      originalName: d.file.originalName,
      sizeBytes: d.file.sizeBytes,
      isEncrypted: d.file.isEncrypted,
      scanStatus: d.file.scanStatus,
    }));

    payload = {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions: getRolePermissions(user.role),
        },
        profile: {
          isIncorporated: profile?.isIncorporated ?? false,
          incorporationDate: profile?.incorporationDate ?? null,
          companyAgeYears: profile?.companyAgeYears ?? null,
          annualTurnoverInr: profile?.annualTurnoverInr ? Number(profile.annualTurnoverInr) : null,
          netWorthInr: profile?.netWorthInr ? Number(profile.netWorthInr) : null,
          yearsExperience: profile?.yearsExperience ?? null,
          similarWorksCount: profile?.similarWorksCount ?? null,
          hasGst: profile?.hasGst ?? true,
          hasPan: profile?.hasPan ?? false,
          hasUdyam: profile?.hasUdyam ?? false,
          hasDpiit: profile?.hasDpiit ?? false,
          certifications: profile?.certifications ?? [],
          operatingStates: profile?.operatingStates ?? ["Maharashtra"],
          profileVerified: profile?.profileVerified ?? false,
          verificationNotes: profile?.verificationNotes ?? null,
        },
        tenders: tenders.map((t) => ({
          id: t.id,
          slug: t.slug,
          title: t.title,
          department: t.department,
          referenceNumber: t.referenceNumber,
          state: t.state,
          city: t.city,
          category: t.category,
          officialUrl: t.officialUrl,
          estimatedValue: t.estimatedValue,
          estimatedValueNumeric: t.estimatedValueNumeric ? Number(t.estimatedValueNumeric) : null,
          tenderFee: t.tenderFee,
          emdAmount: t.emdAmount ? Number(t.emdAmount) : null,
          emdStatus: t.emdStatus,
          closingDate: t.closingDate.toISOString(),
          preBidDate: t.preBidDate ? t.preBidDate.toISOString() : null,
          techBidDeadline: t.techBidDeadline ? t.techBidDeadline.toISOString() : null,
          finBidDeadline: t.finBidDeadline ? t.finBidDeadline.toISOString() : null,
          pipelineStage: t.pipelineStage,
          eligibilityStatus: t.eligibilityStatus,
          eligibilityNotes: t.eligibilityNotes,
          bidDecision: t.bidDecision,
          decisionScore: t.decisionScore,
          submissionPortal: t.submissionPortal,
          submissionRef: t.submissionRef,
          submittedAt: t.submittedAt ? t.submittedAt.toISOString() : null,
          bidValueNumeric: t.bidValueNumeric ? Number(t.bidValueNumeric) : null,
          awardedValueNumeric: t.awardedValueNumeric ? Number(t.awardedValueNumeric) : null,
          isVerified: t.isVerified,
          isDemo: t.isDemo,
          evaluations: t.evaluations.map((e) => ({
            id: e.id,
            weightedScore: e.weightedScore,
            recommendation: e.recommendation,
            rationale: e.rationale,
            managementStatus: e.managementStatus,
            evaluatorEmail: e.evaluatorEmail,
            approvedByEmail: e.approvedByEmail,
            createdAt: e.createdAt.toISOString(),
          })),
          checklistItems: t.checklistItems.map((c) => ({
            id: c.id,
            section: c.section,
            label: c.label,
            templateType: c.templateType,
            completed: c.completed,
            notes: c.notes,
          })),
        })),
        vaultDocs: visibleVault,
        notifications: notifications.map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message,
          dueDate: n.dueDate ? n.dueDate.toISOString() : null,
          isRead: n.isRead,
          emailStatus: n.emailStatus,
          createdAt: n.createdAt.toISOString(),
        })),
        rfps: rfps.map((r) => ({
          id: r.id,
          referenceCode: r.referenceCode,
          title: r.title,
          category: r.category,
          status: r.status,
          budgetRange: r.budgetRange,
          closingDate: r.closingDate ? r.closingDate.toISOString() : null,
          inquiryCount: r._count.inquiries,
        })),
      };
  } catch {
    payload = null;
  }

  if (!payload) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center space-y-3">
        <h1 className="text-2xl font-bold text-[#123653]">Database Unavailable</h1>
        <p className="text-sm text-[#52606F]">
          PostgreSQL is not reachable. Confirm <code className="font-mono">DATABASE_URL</code> is configured in <code className="font-mono">.env</code> and run <code className="font-mono">npm run db:push</code>.
        </p>
      </div>
    );
  }

  return <TenderOpsWorkspace data={payload} />;
}
