import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission, recordAuditLog } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const schema = z.object({
  title: z.string().trim().min(3).max(160),
  version: z.string().trim().min(1).max(30),
  description: z.string().trim().max(400).optional(),
  fileId: z.string().trim().min(1),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const admin = await requirePermission("manage_site_settings");
  if (!admin) return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  try {
    const parsed = schema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid company profile payload." }, { status: 400 });
    }
    const file = await prisma.uploadedFile.findUnique({ where: { id: parsed.data.fileId } });
    if (!file || file.category !== "company_profile" || file.mimeType !== "application/pdf") {
      return NextResponse.json(
        { error: "Attach a validated PDF uploaded as company_profile." },
        { status: 400 }
      );
    }

    const asset = await prisma.$transaction(async (tx) => {
      await tx.companyProfileAsset.updateMany({ data: { isActive: false } });
      return tx.companyProfileAsset.create({
        data: {
          title: parsed.data.title,
          version: parsed.data.version,
          description: parsed.data.description || null,
          fileId: file.id,
          isActive: true,
        },
      });
    });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      action: "COMPANY_PROFILE_PUBLISHED",
      entityType: "CompanyProfileAsset",
      entityId: asset.id,
      details: { version: asset.version },
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to publish company profile PDF.");
  }
}
