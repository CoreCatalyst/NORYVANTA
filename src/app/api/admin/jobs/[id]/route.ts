import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, recordAuditLog } from "@/lib/auth";
import { jobPostingSchema } from "@/lib/validations";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  const { id } = await context.params;
  try {
    const parsed = jobPostingSchema.partial().safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid job update." }, { status: 400 });
    }
    const d = parsed.data;
    const updated = await prisma.jobPosting.update({
      where: { id },
      data: {
        ...d,
        ...(d.closingDate !== undefined
          ? { closingDate: d.closingDate ? new Date(d.closingDate) : null }
          : {}),
      },
    });
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "JOB_UPDATED",
      entityType: "JobPosting",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ job: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update job.");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const admin = await requireAdmin();
  if (!admin || (admin.role !== "SUPER_ADMIN" && admin.role !== "ADMIN")) {
    return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  }
  const { id } = await context.params;
  try {
    await prisma.jobPosting.delete({ where: { id } });
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "JOB_DELETED",
      entityType: "JobPosting",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Unable to delete job.");
  }
}
