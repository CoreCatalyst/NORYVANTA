import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff, recordAuditLog } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

const schema = z.object({
  status: z.enum(["RECEIVED", "SHORTLISTED", "INTERVIEWING", "REJECTED", "HIRED"]).optional(),
  internalNotes: z.string().max(3000).optional(),
});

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
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  const updated = await prisma.jobApplication.update({ where: { id }, data: parsed.data });
  await recordAuditLog({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "APPLICATION_UPDATED",
    entityType: "JobApplication",
    entityId: id,
    details: { status: updated.status },
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ application: updated });
}
