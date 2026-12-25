import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, recordAuditLog } from "@/lib/auth";
import { policyUpdateSchema } from "@/lib/validations";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const admin = await requirePermission("manage_policies");
  if (!admin) return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  const { id } = await context.params;
  try {
    const parsed = policyUpdateSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid policy update." },
        { status: 400 }
      );
    }
    const updated = await prisma.legalPolicy.update({ where: { id }, data: parsed.data });
    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "POLICY_UPDATED",
      entityType: "LegalPolicy",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ policy: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update policy.");
  }
}
