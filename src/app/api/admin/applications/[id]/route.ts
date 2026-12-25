import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, recordAuditLog } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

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
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  const { id } = await context.params;
  try {
    const parsed = schema.safeParse(await parseJsonBody(req));
    if (!parsed.success) return NextResponse.json({ error: "Invalid update." }, { status: 400 });
    const updated = await prisma.jobApplication.update({ where: { id }, data: parsed.data });
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "APPLICATION_UPDATED",
      entityType: "JobApplication",
      entityId: id,
      details: { status: updated.status },
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ application: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update application.");
  }
}
