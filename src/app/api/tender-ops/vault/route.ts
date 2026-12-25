import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requirePermission } from "@/lib/auth";
import { verifyCsrfOrigin } from "@/lib/security";
import { VAULT_DOC_CATEGORIES } from "@/lib/tender-engine";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const createSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.enum(VAULT_DOC_CATEGORIES),
  version: z.string().trim().min(1).max(30).default("v1.0"),
  expiresAt: z.string().optional().or(z.literal("")),
  referenceNote: z.string().trim().max(400).optional().or(z.literal("")),
  isConfidential: z.boolean().default(true),
  fileId: z.string().trim().min(1),
});

function computeDocStatus(expiresAt: Date | null): "ACTIVE" | "EXPIRING_SOON" | "EXPIRED" {
  if (!expiresAt) return "ACTIVE";
  const diffDays = (expiresAt.getTime() - Date.now()) / 86400000;
  if (diffDays < 0) return "EXPIRED";
  if (diffDays <= 30) return "EXPIRING_SOON";
  return "ACTIVE";
}

export async function GET() {
  const user = await requirePermission("view_tender_ops");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  try {
    const docs = await prisma.vaultDocument.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        file: {
          select: { id: true, originalName: true, sizeBytes: true, isEncrypted: true, scanStatus: true },
        },
      },
    });

    const visible = docs
      .filter((d) => d.accessRoles.includes(user.role))
      .map((d) => ({
        ...d,
        status: d.status === "ARCHIVED" ? "ARCHIVED" : computeDocStatus(d.expiresAt),
      }));
    return NextResponse.json({ documents: visible });
  } catch (err) {
    return handleApiError(err, "Unable to load vault documents.");
  }
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("manage_vault");
  if (!user) {
    return NextResponse.json({ error: "Document vault write permission required." }, { status: 403 });
  }

  try {
    const parsed = createSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid vault document fields." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const file = await prisma.uploadedFile.findUnique({ where: { id: d.fileId } });
    if (!file || file.category !== "vault") {
      return NextResponse.json(
        { error: "Attach a file uploaded to the confidential vault." },
        { status: 400 }
      );
    }

    const expiresAt = d.expiresAt ? new Date(d.expiresAt) : null;
    const status = computeDocStatus(expiresAt);

    const created = await prisma.vaultDocument.create({
      data: {
        title: d.title,
        category: d.category,
        version: d.version,
        status,
        isConfidential: d.isConfidential,
        expiresAt,
        referenceNote: d.referenceNote || null,
        fileId: file.id,
        uploadedBy: user.email,
      },
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "VAULT_DOCUMENT_UPLOADED",
      entityType: "VaultDocument",
      entityId: created.id,
      details: { category: created.category, encrypted: file.isEncrypted },
    });

    return NextResponse.json({ document: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to save vault document.");
  }
}
