import { NextResponse, type NextRequest } from "next/server";
import { destroySession, getCurrentUser, recordAuditLog } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (user) {
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "LOGOUT",
      entityType: "User",
      entityId: user.id,
      ipAddress: getClientIp(req),
    });
  }
  await destroySession();
  return NextResponse.json({ ok: true });
}
