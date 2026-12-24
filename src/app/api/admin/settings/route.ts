import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, recordAuditLog } from "@/lib/auth";
import { siteSettingsSchema } from "@/lib/validations";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Admin permission required." }, { status: 403 });

  const parsed = siteSettingsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings values." },
      { status: 400 }
    );
  }
  const updated = await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: { id: "default", ...parsed.data },
  });
  await recordAuditLog({
    actorId: admin.id,
    actorEmail: admin.email,
    action: "SETTINGS_UPDATED",
    entityType: "SiteSetting",
    entityId: "default",
    details: { legalVerified: updated.legalVerified },
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ settings: updated });
}
