import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff, recordAuditLog } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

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
  const staff = await requireStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid inquiry update." }, { status: 400 });
  }

  const updated = await prisma.inquiry.update({
    where: { id },
    data: parsed.data,
  });

  await recordAuditLog({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "INQUIRY_UPDATED",
    entityType: "Inquiry",
    entityId: id,
    details: { status: updated.status },
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ inquiry: updated });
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
  await prisma.inquiry.delete({ where: { id } });
  await recordAuditLog({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "INQUIRY_DELETED",
    entityType: "Inquiry",
    entityId: id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ ok: true });
}
