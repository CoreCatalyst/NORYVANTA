import { NextResponse, type NextRequest } from "next/server";
import { OtpPurpose } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireStaff } from "@/lib/auth";
import { issueOtpChallenge, otpErrorToHttpStatus, verifyOtpChallenge } from "@/lib/otp";
import { isSmtpConfigured } from "@/lib/mailer";
import { getClientIp, verifyCsrfOrigin, verifyPassword } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const requestSchema = z.object({
  action: z.literal("request_otp"),
  currentPassword: z.string().optional(),
});

const updateSchema = z.object({
  action: z.literal("update"),
  enabled: z.boolean(),
  otp: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit OTP."),
  currentPassword: z.string().optional(),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const actor = await requireStaff();
  if (!actor) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const ip = getClientIp(req);

  try {
    const body = await parseJsonBody(req);
    const action = (body as { action?: string } | null)?.action;
    const user = await prisma.user.findUnique({ where: { id: actor.id } });
    if (!user) return NextResponse.json({ error: "Account not found." }, { status: 404 });

    if (action === "request_otp") {
      const parsed = requestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
      }
      if (user.hasLocalPassword) {
        if (!parsed.data.currentPassword || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
          return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
        }
      }
      const otpRes = await issueOtpChallenge({
        userId: user.id,
        targetEmail: user.email,
        purpose: OtpPurpose.ADMIN_LOGIN_2FA,
        emailVariant: "toggle",
        ip,
      });
      if (!otpRes.sent) {
        return NextResponse.json(
          { error: otpRes.error, errorCode: otpRes.errorCode },
          { status: otpErrorToHttpStatus(otpRes.errorCode) }
        );
      }
      return NextResponse.json({
        ok: true,
        message: "Verification OTP sent to your email address.",
      });
    }

    if (action === "update") {
      const parsed = updateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid request." },
          { status: 400 }
        );
      }
      if (parsed.data.enabled && !isSmtpConfigured()) {
        return NextResponse.json(
          { error: "Configure SMTP before enabling Email OTP two-step verification." },
          { status: 503 }
        );
      }
      if (user.hasLocalPassword) {
        if (!parsed.data.currentPassword || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
          return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
        }
      }
      const verified = await verifyOtpChallenge({
        targetEmail: user.email,
        purpose: OtpPurpose.ADMIN_LOGIN_2FA,
        code: parsed.data.otp,
        ip,
      });
      if (!verified.valid) {
        return NextResponse.json(
          { error: verified.error || "Invalid verification code." },
          { status: verified.errorCode === "LOCKED_OUT" ? 423 : 400 }
        );
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { twoFactorEmailEnabled: parsed.data.enabled },
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: "TWO_FACTOR_UPDATED",
        entityType: "User",
        entityId: user.id,
        details: { twoFactorEmailEnabled: parsed.data.enabled },
        ipAddress: ip,
      });

      return NextResponse.json({
        ok: true,
        twoFactorEmailEnabled: parsed.data.enabled,
        message: parsed.data.enabled
          ? "Two-step email OTP verification enabled."
          : "Two-step email OTP verification disabled.",
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return handleApiError(err, "Unable to update two-step verification.");
  }
}
