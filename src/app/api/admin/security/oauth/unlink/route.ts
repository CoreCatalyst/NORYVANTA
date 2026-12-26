import { NextResponse, type NextRequest } from "next/server";
import { OAuthProvider } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireStaff } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin, verifyPassword } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const unlinkSchema = z.object({
  provider: z.enum(["GOOGLE"]),
  currentPassword: z.string().min(1, "Current password is required to unlink an OAuth provider."),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const actor = await requireStaff();
  if (!actor) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  try {
    const parsed = unlinkSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid unlink request." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: actor.id } });
    if (!user) return NextResponse.json({ error: "Account not found." }, { status: 404 });

    // Prevent lockout: never allow unlinking the only sign-in method
    if (!user.hasLocalPassword) {
      return NextResponse.json(
        {
          error:
            "Cannot unlink Google OAuth because no local password is set. Configure a local password via account recovery first.",
        },
        { status: 400 }
      );
    }

    const matches = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }

    const deleted = await prisma.oAuthAccount.deleteMany({
      where: { userId: user.id, provider: OAuthProvider.GOOGLE },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: "Google account is not linked." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "OAUTH_ACCOUNT_UNLINKED",
      entityType: "OAuthAccount",
      details: { provider: parsed.data.provider },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true, message: "Google account unlinked." });
  } catch (err) {
    return handleApiError(err, "Unable to unlink OAuth account.");
  }
}
