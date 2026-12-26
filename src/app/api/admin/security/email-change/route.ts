import { NextResponse, type NextRequest } from "next/server";
import { OtpPurpose } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireStaff } from "@/lib/auth";
import { issueOtpChallenge, verifyOtpChallenge } from "@/lib/otp";
import { isSmtpConfigured, sendEmail } from "@/lib/mailer";
import { renderSecurityNoticeEmail } from "@/lib/email-templates";
import { getClientIp, verifyCsrfOrigin, verifyPassword } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const EMAIL_CHANGE_TTL_MS = 30 * 60 * 1000;

const requestCurrentSchema = z.object({
  action: z.literal("request_current_otp"),
  newEmail: z.string().email("Enter a valid new email address."),
  newUsername: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters.")
    .max(32, "Username cannot exceed 32 characters.")
    .regex(/^[a-zA-Z0-9._-]+$/, "Username may only contain letters, numbers, dot, underscore, or hyphen.")
    .optional()
    .or(z.literal("")),
  currentPassword: z.string().optional(),
});

const verifyCurrentSchema = z.object({
  action: z.literal("verify_current_and_send_new"),
  otp: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit code."),
});

const confirmNewSchema = z.object({
  action: z.literal("confirm_new_email"),
  otp: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit code."),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const actor = await requireStaff();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const ip = getClientIp(req);

  try {
    const body = await parseJsonBody(req);
    const action = (body as { action?: string } | null)?.action;

    if (action === "cancel") {
      await prisma.pendingEmailChange.deleteMany({ where: { userId: actor.id } });
      return NextResponse.json({ ok: true, message: "Pending email change cancelled." });
    }

    const user = await prisma.user.findUnique({ where: { id: actor.id } });
    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    if (action === "request_current_otp") {
      const parsed = requestCurrentSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid email change request." },
          { status: 400 }
        );
      }

      // Require password re-authentication for local-password accounts
      if (user.hasLocalPassword) {
        if (!parsed.data.currentPassword) {
          return NextResponse.json(
            { error: "Current password is required to initiate an email/username change." },
            { status: 400 }
          );
        }
        const matches = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
        if (!matches) {
          return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
        }
      }

      const newEmail = parsed.data.newEmail.trim().toLowerCase();
      const newUsername = parsed.data.newUsername?.trim() || null;
      if (newEmail === user.email && (!newUsername || newUsername === user.username)) {
        return NextResponse.json(
          { error: "Specify a different email address or username." },
          { status: 400 }
        );
      }

      if (newEmail !== user.email) {
        const takenEmail = await prisma.user.findUnique({ where: { email: newEmail } });
        if (takenEmail && takenEmail.id !== user.id) {
          return NextResponse.json({ error: "That email address is unavailable." }, { status: 409 });
        }
      }

      if (newUsername && newUsername !== user.username) {
        const takenUser = await prisma.user.findUnique({ where: { username: newUsername } });
        if (takenUser && takenUser.id !== user.id) {
          return NextResponse.json({ error: "That username is unavailable." }, { status: 409 });
        }
      }

      const otpRes = await issueOtpChallenge({
        userId: user.id,
        targetEmail: user.email,
        purpose: OtpPurpose.EMAIL_CHANGE_CURRENT,
        ip,
        metadata: { newEmail, newUsername },
      });
      if (!otpRes.sent) {
        const status =
          otpRes.errorCode === "SMTP_NOT_CONFIGURED"
            ? 503
            : otpRes.errorCode === "LOCKED_OUT"
              ? 423
              : otpRes.errorCode === "COOLDOWN" || otpRes.errorCode === "RATE_LIMITED"
                ? 429
                : 503;
        return NextResponse.json({ error: otpRes.error, errorCode: otpRes.errorCode }, { status });
      }

      await prisma.pendingEmailChange.upsert({
        where: { userId: user.id },
        update: {
          newEmail,
          newUsername,
          currentVerifiedAt: null,
          newVerifiedAt: null,
          expiresAt: new Date(Date.now() + EMAIL_CHANGE_TTL_MS),
        },
        create: {
          userId: user.id,
          newEmail,
          newUsername,
          expiresAt: new Date(Date.now() + EMAIL_CHANGE_TTL_MS),
        },
      });

      return NextResponse.json({
        ok: true,
        step: "verify_current",
        message: "A 6-digit OTP has been sent to your current email address.",
      });
    }

    if (action === "verify_current_and_send_new") {
      const parsed = verifyCurrentSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid code." },
          { status: 400 }
        );
      }

      const pending = await prisma.pendingEmailChange.findUnique({ where: { userId: user.id } });
      if (!pending || pending.expiresAt <= new Date()) {
        return NextResponse.json(
          { error: "No active email change request. Start the request again." },
          { status: 400 }
        );
      }

      const verified = await verifyOtpChallenge({
        targetEmail: user.email,
        purpose: OtpPurpose.EMAIL_CHANGE_CURRENT,
        code: parsed.data.otp,
        ip,
      });
      if (!verified.valid) {
        return NextResponse.json(
          { error: verified.error || "Invalid verification code." },
          { status: verified.errorCode === "LOCKED_OUT" ? 423 : 400 }
        );
      }

      // Send a SEPARATE OTP to the new email address before changing anything
      const newOtp = await issueOtpChallenge({
        userId: user.id,
        targetEmail: pending.newEmail,
        purpose: OtpPurpose.EMAIL_CHANGE_NEW,
        ip,
      });
      if (!newOtp.sent) {
        return NextResponse.json(
          { error: newOtp.error || "Unable to send OTP to new email address." },
          { status: newOtp.errorCode === "SMTP_NOT_CONFIGURED" ? 503 : 429 }
        );
      }

      await prisma.pendingEmailChange.update({
        where: { userId: user.id },
        data: { currentVerifiedAt: new Date() },
      });

      return NextResponse.json({
        ok: true,
        step: "verify_new",
        message: "Current email verified. A separate 6-digit OTP has been sent to the new email address.",
      });
    }

    if (action === "confirm_new_email") {
      const parsed = confirmNewSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid code." },
          { status: 400 }
        );
      }

      const pending = await prisma.pendingEmailChange.findUnique({ where: { userId: user.id } });
      if (!pending || pending.expiresAt <= new Date() || !pending.currentVerifiedAt) {
        return NextResponse.json(
          { error: "Current email must be verified first before confirming the new email." },
          { status: 400 }
        );
      }

      const verified = await verifyOtpChallenge({
        targetEmail: pending.newEmail,
        purpose: OtpPurpose.EMAIL_CHANGE_NEW,
        code: parsed.data.otp,
        ip,
      });
      if (!verified.valid) {
        return NextResponse.json(
          { error: verified.error || "Invalid verification code." },
          { status: verified.errorCode === "LOCKED_OUT" ? 423 : 400 }
        );
      }

      const oldEmail = user.email;
      const [updated] = await prisma.$transaction([
        prisma.user.update({
          where: { id: user.id },
          data: {
            email: pending.newEmail,
            ...(pending.newUsername ? { username: pending.newUsername } : {}),
          },
          select: { id: true, email: true, username: true },
        }),
        prisma.pendingEmailChange.delete({ where: { userId: user.id } }),
      ]);

      await recordAuditLog({
        actorId: user.id,
        actorEmail: updated.email,
        action: "EMAIL_CHANGED",
        entityType: "User",
        entityId: user.id,
        details: { previousEmail: oldEmail, newEmail: updated.email, username: updated.username },
        ipAddress: ip,
      });

      if (isSmtpConfigured()) {
        const oldNotice = renderSecurityNoticeEmail({
          heading: "Account Email Changed",
          subject: "NORYVANTA Security Notice — Account Email Changed",
          summary: `Your NORYVANTA administrator account email was updated from ${oldEmail} to ${updated.email}.`,
        });
        const newNotice = renderSecurityNoticeEmail({
          heading: "New Account Email Verified",
          subject: "NORYVANTA Security Notice — New Email Confirmed",
          summary: `Your email address ${updated.email} has been verified and attached to your NORYVANTA administrator account.`,
        });
        await Promise.all([
          sendEmail({ to: oldEmail, ...oldNotice }),
          sendEmail({ to: updated.email, ...newNotice }),
        ]);
      }

      return NextResponse.json({
        ok: true,
        email: updated.email,
        username: updated.username,
        message: "Email/username updated and confirmation notices sent.",
      });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return handleApiError(err, "Unable to process email change request.");
  }
}
