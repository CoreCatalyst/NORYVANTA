import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, recordAuditLog } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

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
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid company profile payload." }, { status: 400 });
  }
  const file = await prisma.uploadedFile.findUnique({ where: { id: parsed.data.fileId } });
  if (!file || file.category !== "company_profile" || file.mimeType !== "application/pdf") {
    return NextResponse.json({ error: "Attach a validated PDF uploaded as company_profile." }, { status: 400 });
  }

  await prisma.companyProfileAsset.updateMany({ data: { isActive: false } });
  const asset = await prisma.companyProfileAsset.create({
    data: {
      title: parsed.data.title,
      version: parsed.data.version,
      description: parsed.data.description || null,
      fileId: file.id,
      isActive: true,
    },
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
}
