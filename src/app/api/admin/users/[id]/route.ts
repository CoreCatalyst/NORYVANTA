import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdmin } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const patchUserSchema = z.object({
  role: z
    .enum([
      "SUPER_ADMIN",
      "DIRECTOR",
      "ADMIN",
      "TENDER_MANAGER",
      "TENDER_EXECUTIVE",
      "FINANCE_MANAGER",
      "DOCUMENT_MANAGER",
      "VIEWER",
      "EDITOR",
      "CLIENT",
    ])
    .optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const actor = await requireAdmin();
  if (!actor) return NextResponse.json({ error: "Admin permission required." }, { status: 403 });

  const { id } = await context.params;
  try {
    const parsed = patchUserSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid user update fields." }, { status: 400 });
    }
    const d = parsed.data;

    // Prevent self-lockout / self-demotion
    if (id === actor.id) {
      if (d.isActive === false) {
        return NextResponse.json({ error: "You cannot deactivate your own account." }, { status: 400 });
      }
      if (d.role && d.role !== actor.role) {
        return NextResponse.json({ error: "You cannot change your own role." }, { status: 400 });
      }
    }

    // Prevent privilege escalation: only SUPER_ADMIN can assign/revoke SUPER_ADMIN
    const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true, email: true } });
    if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

    if ((target.role === "SUPER_ADMIN" || d.role === "SUPER_ADMIN") && actor.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Only a SUPER_ADMIN can modify SUPER_ADMIN privileges." },
        { status: 403 }
      );
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(d.role !== undefined ? { role: d.role } : {}),
        ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      },
      select: { id: true, email: true, name: true, role: true, isActive: true },
    });

    // Immediately revoke all sessions if account is deactivated or role changes
    if (d.isActive === false || (d.role !== undefined && d.role !== target.role)) {
      await prisma.session.deleteMany({ where: { userId: id } });
    }

    await recordAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: "USER_ACCESS_UPDATED",
      entityType: "User",
      entityId: id,
      details: { targetEmail: target.email, role: updated.role, isActive: updated.isActive },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update user.");
  }
}
