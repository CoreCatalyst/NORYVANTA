import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, recordAuditLog } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const patchSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "IN_DISCUSSION", "PROPOSAL_SENT", "WON", "LOST"]).optional(),
  internalNotes: z.string().max(4000).optional(),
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
    const parsed = patchSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid inquiry update." }, { status: 400 });
    }
    const updated = await prisma.inquiry.update({ where: { id }, data: parsed.data });
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "INQUIRY_UPDATED",
      entityType: "Inquiry",
      entityId: id,
      details: { status: updated.status },
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ inquiry: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update inquiry.");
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
    await prisma.inquiry.delete({ where: { id } });
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "INQUIRY_DELETED",
      entityType: "Inquiry",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Unable to delete inquiry.");
  }
}
