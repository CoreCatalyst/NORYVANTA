import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, recordAuditLog } from "@/lib/auth";
import { siteSettingsSchema } from "@/lib/validations";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

export async function GET() {
  const admin = await requirePermission("manage_site_settings");
  if (!admin) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  try {
    const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err, "Unable to load settings.");
  }
}

export async function PATCH(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const admin = await requirePermission("manage_site_settings");
  if (!admin) return NextResponse.json({ error: "Admin permission required." }, { status: 403 });

  try {
    const parsed = siteSettingsSchema.safeParse(await parseJsonBody(req));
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
      details: { legalVerified: updated.legalVerified, whatsappEnabled: updated.whatsappEnabled },
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ settings: updated });
  } catch (err) {
    return handleApiError(err, "Unable to save settings.");
  }
}
