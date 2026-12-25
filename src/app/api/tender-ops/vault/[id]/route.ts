import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requirePermission } from "@/lib/auth";
import { verifyCsrfOrigin } from "@/lib/security";
import { handleApiError } from "@/lib/api-error";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("manage_vault");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { id } = await context.params;
  try {
    await prisma.vaultDocument.delete({ where: { id } });
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "VAULT_DOCUMENT_DELETED",
      entityType: "VaultDocument",
      entityId: id,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Unable to delete vault document.");
  }
}
