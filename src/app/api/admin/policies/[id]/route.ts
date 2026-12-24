import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, recordAuditLog } from "@/lib/auth";
import { policyUpdateSchema } from "@/lib/validations";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

export async function PATCH(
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
  const parsed = policyUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid policy update." },
      { status: 400 }
    );
  }
  const updated = await prisma.legalPolicy.update({ where: { id }, data: parsed.data });
  await recordAuditLog({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "POLICY_UPDATED",
    entityType: "LegalPolicy",
    entityId: id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ policy: updated });
}
