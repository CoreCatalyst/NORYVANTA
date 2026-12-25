import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, recordAuditLog } from "@/lib/auth";
import { serviceUpdateSchema } from "@/lib/validations";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requirePermission("manage_content");
  if (!staff) return NextResponse.json({ error: "Content permission required." }, { status: 403 });
  const { id } = await context.params;
  try {
    const parsed = serviceUpdateSchema.partial().safeParse(await parseJsonBody(req));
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
  } catch (err) {
    return handleApiError(err, "Unable to update service.");
  }
}
