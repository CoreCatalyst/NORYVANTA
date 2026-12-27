import { NextResponse, type NextRequest } from "next/server";
import { OtpPurpose } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { issueOtpChallenge, otpErrorToHttpStatus, verifyOtpChallenge } from "@/lib/otp";
import { isSmtpConfigured, sendEmail } from "@/lib/mailer";
import { renderSecurityNoticeEmail } from "@/lib/email-templates";
import {
  checkRateLimit,
  getClientIp,
  hashPassword,
  verifyCsrfOrigin,
} from "@/lib/security";
import { recordAuditLog } from "@/lib/auth";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const requestSchema = z.object({
  action: z.literal("request"),
  email: z.string().email("Enter a valid email address."),
});

const resetSchema = z
  .object({
    action: z.literal("reset"),
    email: z.string().email("Enter a valid email address."),
    otp: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit verification code."),
    newPassword: z
      .string()
      .min(10, "New password must be at least 10 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`forgot-pwd:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await parseJsonBody(req);
    const action = (body as { action?: string } | null)?.action;

    if (action === "request") {
      const parsed = requestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Enter a valid email address." },
          { status: 400 }
        );
      }

      if (!isSmtpConfigured()) {
        return NextResponse.json(
          {
            error:
              "Email delivery (SMTP) is not configured yet. Configure SMTP_* in .env to enable password recovery OTPs.",
            errorCode: "SMTP_NOT_CONFIGURED",
          },
          { status: 503 }
        );
      }

      const email = parsed.data.email.trim().toLowerCase();
      const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true, isActive: true },
      });

      const otpRes = await issueOtpChallenge({
        userId: user?.isActive ? user.id : null,
        targetEmail: email,
        purpose: OtpPurpose.PASSWORD_RESET,
        ip,
        skipEmailSendIfMissingUser: true,
      });

      if (!otpRes.sent && otpRes.errorCode === "SMTP_QUOTA_EXCEEDED") {
        return NextResponse.json(
          { error: otpRes.error, errorCode: otpRes.errorCode },
          { status: otpErrorToHttpStatus(otpRes.errorCode) }
        );
      }
      if (!otpRes.sent && (otpRes.errorCode === "COOLDOWN" || otpRes.errorCode === "RATE_LIMITED")) {
        return NextResponse.json({ error: otpRes.error }, { status: 429 });
      }
      if (!otpRes.sent && otpRes.errorCode === "LOCKED_OUT") {
        return NextResponse.json({ error: otpRes.error }, { status: 423 });
      }

      // Generic message — never reveal whether an email belongs to an admin/account.
      return NextResponse.json({
        ok: true,
        message:
          "If an active account matches that email, a 6-digit recovery code has been sent (valid for 5 minutes).",
      });
    }

    if (action === "reset") {
      const parsed = resetSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid reset input." },
          { status: 400 }
        );
      }

      const email = parsed.data.email.trim().toLowerCase();
      const verified = await verifyOtpChallenge({
        targetEmail: email,
        purpose: OtpPurpose.PASSWORD_RESET,
        code: parsed.data.otp,
        ip,
      });

      if (!verified.valid || !verified.userId) {
        return NextResponse.json(
          {
            error: verified.error || "Invalid or expired verification code.",
            ...(typeof verified.attemptsRemaining === "number"
              ? { attemptsRemaining: verified.attemptsRemaining }
              : {}),
          },
          { status: verified.errorCode === "LOCKED_OUT" ? 423 : 400 }
        );
      }

      const passwordHash = await hashPassword(parsed.data.newPassword);
      const now = new Date();

      await prisma.$transaction([
        prisma.user.update({
          where: { id: verified.userId },
          data: {
            passwordHash,
            hasLocalPassword: true,
            passwordChangedAt: now,
            failedLoginCount: 0,
            lockedUntil: null,
          },
        }),
        // Invalidate ALL active sessions after password reset
        prisma.session.deleteMany({ where: { userId: verified.userId } }),
      ]);

      await recordAuditLog({
        actorId: verified.userId,
        actorEmail: email,
        action: "ACCOUNT_RECOVERY_COMPLETED",
        entityType: "User",
        entityId: verified.userId,
        details: { sessionsRevoked: "all" },
        ipAddress: ip,
      });

      if (isSmtpConfigured()) {
        const notice = renderSecurityNoticeEmail({
          heading: "Password Reset Completed",
          subject: "NORYVANTA Security Notice — Password Reset Completed",
          summary:
            "Your NORYVANTA password was reset via OTP verification and all existing sessions have been signed out.",
        });
        await sendEmail({ to: email, ...notice });
      }

      return NextResponse.json({
        ok: true,
        message: "Password reset complete. All previous sessions were revoked. You may now sign in.",
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return handleApiError(err, "Unable to process password recovery request.");
  }
}
