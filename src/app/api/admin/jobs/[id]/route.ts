import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, recordAuditLog } from "@/lib/auth";
import { jobPostingSchema } from "@/lib/validations";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requireStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const parsed = jobPostingSchema.partial().safeParse(await req.json());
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
    actorId: staff.id,
    actorEmail: staff.email,
    action: "JOB_UPDATED",
    entityType: "JobPosting",
    entityId: id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ job: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requireStaff();
  if (!staff || staff.role === "EDITOR") {
    return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  }
  const { id } = await context.params;
  await prisma.jobPosting.delete({ where: { id } });
  await recordAuditLog({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "JOB_DELETED",
    entityType: "JobPosting",
    entityId: id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ ok: true });
}
