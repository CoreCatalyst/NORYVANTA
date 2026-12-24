import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Download, FileText, FolderKanban, LifeBuoy, Receipt } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/shared/logout-button";
import { ClientTicketForm } from "@/components/dashboard/client-ticket-form";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Client Portal",
  robots: { index: false, follow: false },
};

export default async function ClientPortalPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/client-portal/login");

  const [projects, tickets] = await Promise.all([
    prisma.clientProject.findMany({
      where: { clientId: user.id },
      include: {
        documents: { include: { file: true } },
        updates: { orderBy: { createdAt: "desc" } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.supportTicket.findMany({
      where: { clientId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="bg-[#F5F8FA] min-h-[80vh] py-10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5EAF0] bg-white p-6">
          <div>
            <Badge variant="teal" className="mb-2">Client Workspace</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#123653]">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-[#52606F]">
              {user.companyName || "Client Account"} · {user.email}
            </p>
          </div>
          <LogoutButton redirectTo="/client-portal/login" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Projects & Docs */}
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-lg font-bold text-[#123653] flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-[#1597A8]" aria-hidden="true" />
              Active Projects
            </h2>
            {projects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center text-sm text-[#52606F]">
                No projects are assigned to your account yet. Contact our team to link your engagement.
              </div>
            ) : (
              projects.map((p) => (
                <div key={p.id} className="rounded-2xl border border-[#E5EAF0] bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0E7886]">{p.code}</span>
                    <Badge variant="sky">{p.status}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-[#123653]">{p.title}</h3>
                  <p className="text-sm text-[#52606F]">{p.summary}</p>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-[#52606F] mb-1">
                      <span>Milestone Progress</span>
                      <span>{p.progressPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E5EAF0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#123653] to-[#1597A8]"
                        style={{ width: `${Math.min(100, Math.max(0, p.progressPct))}%` }}
                      />
                    </div>
                  </div>
                  {p.updates.length > 0 && (
                    <div className="border-t border-[#E5EAF0] pt-4 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#52606F]">
                        Recent Updates
                      </p>
                      {p.updates.map((u) => (
                        <div key={u.id} className="rounded-xl bg-[#F5F8FA] p-3 text-xs">
                          <p className="font-bold text-[#123653]">
                            {u.title} <span className="font-normal text-[#52606F]">· {formatDate(u.createdAt)}</span>
                          </p>
                          <p className="text-[#52606F] mt-0.5">{u.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {p.documents.length > 0 && (
                    <div className="border-t border-[#E5EAF0] pt-4 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#52606F]">
                        Shared Documents
                      </p>
                      {p.documents.map((d) => (
                        <a
                          key={d.id}
                          href={`/api/files/${d.fileId}`}
                          className="flex items-center justify-between rounded-xl border border-[#E5EAF0] px-3 py-2 text-xs font-medium text-[#123653] hover:bg-[#F5F8FA]"
                        >
                          <span className="inline-flex items-center gap-2">
                            <FileText className="h-3.5 w-3.5 text-[#0E7886]" aria-hidden="true" />
                            {d.title}
                          </span>
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}

            {/* Invoices Future Ready Card */}
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6 flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FA] border border-[#E5EAF0] text-[#0E7886]">
                <Receipt className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-[#123653]">Invoices & Payments</h3>
                  <Badge variant="neutral">Future Module</Badge>
                </div>
                <p className="text-xs text-[#52606F] mt-1">
                  Invoice history and payment gateway integration will be enabled here for
                  contracted engagements once activated.
                </p>
              </div>
            </div>
          </div>

          {/* Support Tickets */}
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-lg font-bold text-[#123653] flex items-center gap-2">
              <LifeBuoy className="h-5 w-5 text-[#1597A8]" aria-hidden="true" />
              Support Requests
            </h2>
            <div className="rounded-2xl border border-[#E5EAF0] bg-white p-6">
              <ClientTicketForm />
            </div>

            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-[#E5EAF0] bg-white p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-bold text-[#123653]">{t.subject}</span>
                    <Badge variant="neutral">{t.status}</Badge>
                  </div>
                  <p className="text-xs text-[#52606F]">{t.message}</p>
                  <p className="text-[11px] text-[#6B7785] mt-2">
                    Priority: {t.priority} · {formatDate(t.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
