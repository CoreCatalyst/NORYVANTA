import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  destroySession,
  getCurrentSessionTokenHash,
  recordAuditLog,
  requireStaff,
} from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const revokeSchema = z.object({
  sessionId: z.string().min(1).optional(),
  allOther: z.boolean().optional(),
  allDevices: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const actor = await requireStaff();
  if (!actor) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const parsed = revokeSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid session revoke request." }, { status: 400 });
    }
    const { sessionId, allOther, allDevices } = parsed.data;
    const currentHash = await getCurrentSessionTokenHash();
    const ip = getClientIp(req);

    if (allDevices) {
      const result = await prisma.session.deleteMany({ where: { userId: actor.id } });
      await destroySession();
      await recordAuditLog({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "SESSION_REVOKED",
        entityType: "Session",
        details: { scope: "ALL_DEVICES", count: result.count },
        ipAddress: ip,
      });
      return NextResponse.json({ ok: true, revokedCount: result.count, signedOut: true });
    }

    if (allOther) {
      const result = await prisma.session.deleteMany({
        where: {
          userId: actor.id,
          ...(currentHash ? { NOT: { tokenHash: currentHash } } : {}),
        },
      });
      await recordAuditLog({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "SESSION_REVOKED",
        entityType: "Session",
        details: { scope: "ALL_OTHER", count: result.count },
        ipAddress: ip,
      });
      return NextResponse.json({ ok: true, revokedCount: result.count });
    }

    if (sessionId) {
      const deleted = await prisma.session.deleteMany({
        where: { id: sessionId, userId: actor.id },
      });
      if (deleted.count === 0) {
        return NextResponse.json({ error: "Session not found." }, { status: 404 });
      }
      await recordAuditLog({
        actorId: actor.id,
        actorEmail: actor.email,
        action: "SESSION_REVOKED",
        entityType: "Session",
        entityId: sessionId,
        details: { scope: "SINGLE" },
        ipAddress: ip,
      });
      return NextResponse.json({ ok: true, revokedCount: deleted.count });
    }

    return NextResponse.json({ error: "Specify a session or revoke scope." }, { status: 400 });
  } catch (err) {
    return handleApiError(err, "Unable to revoke sessions.");
  }
}
