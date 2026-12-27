import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaffRole, recordAuditLog } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { decryptVaultBuffer } from "@/lib/tender-engine";
import { getStoredObject, resolveVisibilityForCategory } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const file = await prisma.uploadedFile.findUnique({ where: { id } });
    if (!file) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }

    const expectedVisibility = resolveVisibilityForCategory(file.category);
    const isEffectivelyPublic = file.isPublic && expectedVisibility === "public";

    if (!isEffectivelyPublic || file.category === "vault") {
      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Authentication required." }, { status: 401 });
      }
      if (file.category === "vault") {
        if (!hasPermission(user.role, "download_vault_doc")) {
          return NextResponse.json({ error: "Vault download permission denied." }, { status: 403 });
        }
        const vaultRec = await prisma.vaultDocument.findFirst({ where: { fileId: file.id } });
        if (vaultRec && vaultRec.accessRoles.length > 0 && !vaultRec.accessRoles.includes(user.role)) {
          return NextResponse.json({ error: "Your role cannot access this confidential document." }, { status: 403 });
        }
        await recordAuditLog({
          actorId: user.id,
          actorEmail: user.email,
          action: "VAULT_DOCUMENT_DOWNLOADED",
          entityType: "VaultDocument",
          entityId: vaultRec?.id || file.id,
        });
      } else if (!isStaffRole(user.role)) {
        // Clients may only access documents attached to their own projects
        const allowed = await prisma.clientDocument.findFirst({
          where: { fileId: file.id, project: { clientId: user.id } },
        });
        if (!allowed) {
          return NextResponse.json({ error: "Forbidden." }, { status: 403 });
        }
      }
    }

    const rawBytes = await getStoredObject(isEffectivelyPublic ? "public" : "private", file.storageKey);
    if (!rawBytes) {
      return NextResponse.json({ error: "File not found in storage." }, { status: 404 });
    }

    const bytes = file.isEncrypted ? decryptVaultBuffer(Buffer.from(rawBytes)) : rawBytes;
    const safeHeaderName = file.originalName.replace(/["\\\r\n]/g, "_").slice(0, 120) || "document";
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `attachment; filename="${safeHeaderName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": isEffectivelyPublic ? "public, max-age=3600" : "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "File could not be retrieved." }, { status: 404 });
  }
}
