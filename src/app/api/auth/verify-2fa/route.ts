import { NextResponse, type NextRequest } from "next/server";
import { OtpPurpose } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  clearPending2faCookie,
  createSession,
  readPending2faCookie,
  recordAuditLog,
  recordLoginEvent,
} from "@/lib/auth";
import { verifyOtpChallenge } from "@/lib/otp";
import { checkRateLimit, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const verify2faSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit verification code."),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || undefined;
  const rl = checkRateLimit(`verify-2fa:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many verification attempts." }, { status: 429 });
  }

  try {
    const pending = await readPending2faCookie();
    if (!pending) {
      return NextResponse.json(
        { error: "Two-step verification session expired. Please sign in again." },
        { status: 401 }
      );
    }

    const parsed = verify2faSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid code." },
        { status: 400 }
      );
    }

    const res = await verifyOtpChallenge({
      targetEmail: pending.email,
      purpose: OtpPurpose.ADMIN_LOGIN_2FA,
      code: parsed.data.otp,
      ip,
    });

    if (!res.valid) {
      await recordLoginEvent({
        userId: pending.userId,
        email: pending.email,
        method: "otp_2fa",
        success: false,
        reason: res.errorCode || "INVALID_OTP",
        ipAddress: ip,
        userAgent: ua,
      });
      return NextResponse.json(
        {
          error: res.error || "Invalid verification code.",
          ...(typeof res.attemptsRemaining === "number"
            ? { attemptsRemaining: res.attemptsRemaining }
            : {}),
        },
        { status: res.errorCode === "LOCKED_OUT" ? 423 : 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: pending.userId } });
    if (!user || !user.isActive) {
      await clearPending2faCookie();
      return NextResponse.json({ error: "Account unavailable." }, { status: 401 });
    }

    await clearPending2faCookie();
    await createSession({
      userId: user.id,
      ipAddress: ip,
      userAgent: ua,
      authMethod: `${pending.method}+email_otp`,
    });

    await recordLoginEvent({
      userId: user.id,
      email: user.email,
      method: "otp_2fa",
      success: true,
      ipAddress: ip,
      userAgent: ua,
    });
    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: pending.method === "google_oauth" ? "OAUTH_LOGIN_SUCCESS" : "LOGIN_SUCCESS",
      entityType: "User",
      entityId: user.id,
      details: { twoFactor: true },
      ipAddress: ip,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        companyName: user.companyName,
      },
      redirectTo: pending.redirectTo,
    });
  } catch (err) {
    return handleApiError(err, "Unable to complete verification.");
  }
}
