import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, recordAuditLog } from "@/lib/auth";
import { articleSchema } from "@/lib/validations";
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
    const parsed = articleSchema.partial().safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid article payload." }, { status: 400 });
    }
    const d = parsed.data;
    const updated = await prisma.article.update({
      where: { id },
      data: {
        ...d,
        ...(d.status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
      },
    });
    await recordAuditLog({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "ARTICLE_UPDATED",
      entityType: "Article",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ article: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update article.");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requirePermission("manage_content");
  if (!staff || (staff.role !== "SUPER_ADMIN" && staff.role !== "ADMIN")) {
    return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  }
  const { id } = await context.params;
  try {
    await prisma.article.delete({ where: { id } });
    await recordAuditLog({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "ARTICLE_DELETED",
      entityType: "Article",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Unable to delete article.");
  }
}
