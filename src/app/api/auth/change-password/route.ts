import { NextResponse, type NextRequest } from "next/server";
import { OtpPurpose } from "@prisma/client";
import { z } from "zod";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, recordAuditLog, SESSION_COOKIE_NAME } from "@/lib/auth";
import { verifyOtpChallenge } from "@/lib/otp";
import { isSmtpConfigured, sendEmail } from "@/lib/mailer";
import { renderSecurityNoticeEmail } from "@/lib/email-templates";
import {
  checkRateLimit,
  getClientIp,
  hashPassword,
  hashToken,
  verifyCsrfOrigin,
  verifyPassword,
} from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit OTP sent to your email."),
    newPassword: z
      .string()
      .min(10, "New password must be at least 10 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  });

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`chg-pwd:${user.id}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many password change attempts." }, { status: 429 });
  }

  try {
    const parsed = changePasswordSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid password input." },
        { status: 400 }
      );
    }

    const record = await prisma.user.findUnique({ where: { id: user.id } });
    if (!record) return NextResponse.json({ error: "Account not found." }, { status: 404 });

    if (!record.hasLocalPassword) {
      return NextResponse.json(
        { error: "This account uses OAuth-only authentication. Use Forgot Password to set a local password." },
        { status: 400 }
      );
    }

    const matches = await verifyPassword(parsed.data.currentPassword, record.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }

    const verified = await verifyOtpChallenge({
      targetEmail: record.email,
      purpose: OtpPurpose.PASSWORD_CHANGE,
      code: parsed.data.otp,
      ip,
    });
    if (!verified.valid) {
      return NextResponse.json(
        { error: verified.error || "Invalid or expired OTP." },
        { status: verified.errorCode === "LOCKED_OUT" ? 423 : 400 }
      );
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: newHash,
        hasLocalPassword: true,
        passwordChangedAt: new Date(),
      },
    });

    // Revoke all other active sessions for this user
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (raw) {
      await prisma.session.deleteMany({
        where: { userId: user.id, NOT: { tokenHash: hashToken(raw) } },
      });
    }

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "PASSWORD_CHANGED",
      entityType: "User",
      entityId: user.id,
      details: { otpVerified: true, otherSessionsRevoked: true },
      ipAddress: ip,
    });

    if (isSmtpConfigured()) {
      const notice = renderSecurityNoticeEmail({
        heading: "Password Changed Successfully",
        subject: "NORYVANTA Security Notice — Password Changed",
        summary:
          "Your local NORYVANTA password was updated and all other active sessions were immediately revoked.",
      });
      await sendEmail({ to: user.email, ...notice });
    }

    return NextResponse.json({
      ok: true,
      message: "Password updated and all other sessions revoked.",
    });
  } catch (err) {
    return handleApiError(err, "Unable to change password.");
  }
}
