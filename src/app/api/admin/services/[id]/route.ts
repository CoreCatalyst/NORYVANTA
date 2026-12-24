import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, recordAuditLog } from "@/lib/auth";
import { serviceUpdateSchema } from "@/lib/validations";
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
  const parsed = serviceUpdateSchema.partial().safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service payload." }, { status: 400 });
  }
  const updated = await prisma.service.update({ where: { id }, data: parsed.data });
  await recordAuditLog({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "SERVICE_UPDATED",
    entityType: "Service",
    entityId: id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ service: updated });
}
