import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getActiveCompanyProfilePdf, getSiteSettings } from "@/lib/data";
import { AdminWorkspace } from "@/components/dashboard/admin-workspace";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/admin/login");
  }

  const now = new Date();
  const in14Days = new Date(now.getTime() + 14 * 86400000);
  const canManageUsers = user.role === "SUPER_ADMIN" || user.role === "ADMIN";

  let bootstrap: Parameters<typeof AdminWorkspace>[0]["data"] | null = null;
  try {
    const [
      settings,
      activeProfile,
      inquiries,
      tenders,
      articles,
      jobs,
      applications,
      services,
      policies,
      auditLogs,
      subscriberCount,
      users,
    ] = await Promise.all([
      getSiteSettings(),
      getActiveCompanyProfilePdf(),
      prisma.inquiry.findMany({
        orderBy: { createdAt: "desc" },
        include: { attachment: { select: { id: true, originalName: true, sizeBytes: true } } },
        take: 150,
      }),
      prisma.governmentTender.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.article.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.jobPosting.findMany({
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { applications: true } } },
      }),
      prisma.jobApplication.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          job: { select: { title: true } },
          resumeFile: { select: { id: true, originalName: true, sizeBytes: true } },
        },
        take: 150,
      }),
      prisma.service.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.legalPolicy.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
      prisma.newsletterSubscriber.count({ where: { unsubscribedAt: null } }),
      canManageUsers
        ? prisma.user.findMany({
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
              companyName: true,
              isActive: true,
              lastLoginAt: true,
            },
          })
        : Promise.resolve([]),
    ]);

    bootstrap = {
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      counts: {
        totalInquiries: inquiries.length,
        newInquiries: inquiries.filter((i) => i.status === "NEW").length,
        totalTenders: tenders.length,
        activeTenders: tenders.filter((t) => t.status === "OPEN" || t.status === "CLOSING_SOON").length,
        upcomingDeadlines: tenders.filter(
          (t) =>
            (t.status === "OPEN" || t.status === "CLOSING_SOON") &&
            t.closingDate >= now &&
            t.closingDate <= in14Days
        ).length,
        jobApplications: applications.length,
        publishedArticles: articles.filter((a) => a.status === "PUBLISHED").length,
        subscribers: subscriberCount,
      },
      inquiries: inquiries.map((i) => ({ ...i, createdAt: i.createdAt.toISOString() })),
      tenders: tenders.map((t) => ({
        ...t,
        publishedDate: t.publishedDate.toISOString(),
        closingDate: t.closingDate.toISOString(),
      })),
      articles: articles.map((a) => ({
        ...a,
        publishedAt: a.publishedAt ? a.publishedAt.toISOString() : null,
      })),
      jobs: jobs.map((j) => ({
        id: j.id,
        title: j.title,
        department: j.department,
        location: j.location,
        employmentType: j.employmentType,
        experience: j.experience,
        isActive: j.isActive,
        isDemo: j.isDemo,
        applicationCount: j._count.applications,
      })),
      applications: applications.map((a) => ({
        id: a.id,
        jobTitle: a.job.title,
        fullName: a.fullName,
        email: a.email,
        phone: a.phone,
        experienceYrs: a.experienceYrs,
        coverNote: a.coverNote,
        status: a.status,
        createdAt: a.createdAt.toISOString(),
        resume: a.resumeFile,
      })),
      services,
      policies,
      settings,
      activeProfile,
      users: users.map((u) => ({
        ...u,
        lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
      })),
      auditLogs: auditLogs.map((l) => ({
        id: l.id,
        actorEmail: l.actorEmail,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  } catch {
    bootstrap = null;
  }

  if (!bootstrap) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center space-y-3">
        <h1 className="text-2xl font-bold text-[#123653]">Database Unavailable</h1>
        <p className="text-sm text-[#52606F]">
          PostgreSQL is not reachable. Confirm <code className="font-mono">DATABASE_URL</code> is configured in <code className="font-mono">.env</code> and migrations are applied.
        </p>
      </div>
    );
  }

  return <AdminWorkspace data={bootstrap} />;
}
