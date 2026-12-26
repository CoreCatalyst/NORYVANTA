import crypto from "crypto";
import type { OtpPurpose, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, hashIp } from "@/lib/security";
import { isSmtpConfigured, sendEmail } from "@/lib/mailer";
import { recordAuditLog } from "@/lib/auth";

export const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
export const OTP_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

function getOtpSigningKey(): string {
  const secret = process.env.SESSION_SECRET;
  if ((!secret || secret.length < 16) && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be configured in production for OTP hashing.");
  }
  return secret || "dev-only-change-in-production-noryvanta";
}

export function generateOtpCode(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtp(code: string, targetEmail: string, purpose: OtpPurpose): string {
  const normalized = `${purpose}:${targetEmail.trim().toLowerCase()}:${code.trim()}`;
  return crypto.createHmac("sha256", getOtpSigningKey()).update(normalized).digest("hex");
}

function constantTimeHexEqual(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    if (ba.length !== bb.length || ba.length === 0) return false;
    return crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

function purposeLabel(purpose: OtpPurpose): string {
  switch (purpose) {
    case "EMAIL_CHANGE_CURRENT":
      return "Verify Your Current Email Address";
    case "EMAIL_CHANGE_NEW":
      return "Verify Your New Email Address";
    case "PASSWORD_CHANGE":
      return "Confirm Admin Password Change";
    case "PASSWORD_RESET":
      return "Reset Your NORYVANTA Password";
    case "ADMIN_LOGIN_2FA":
      return "Two-Step Verification Sign-In Code";
    case "OAUTH_LINK":
      return "Confirm Google Account Linking";
  }
}

export interface IssueOtpResult {
  sent: boolean;
  errorCode?:
    | "SMTP_NOT_CONFIGURED"
    | "SMTP_SEND_FAILED"
    | "RATE_LIMITED"
    | "COOLDOWN"
    | "LOCKED_OUT";
  error?: string;
  retryAfterSeconds?: number;
}

export async function issueOtpChallenge(params: {
  userId?: string | null;
  targetEmail: string;
  purpose: OtpPurpose;
  ip: string;
  metadata?: Prisma.InputJsonValue;
  skipEmailSendIfMissingUser?: boolean;
}): Promise<IssueOtpResult> {
  const email = params.targetEmail.trim().toLowerCase();
  const ipHash = hashIp(params.ip);

  // Rate limits by account and IP
  const acctRl = checkRateLimit(`otp-issue-acct:${params.purpose}:${email}`, 5, 15 * 60 * 1000);
  if (!acctRl.allowed) {
    return {
      sent: false,
      errorCode: "RATE_LIMITED",
      error: `Too many OTP requests. Please wait ${acctRl.retryAfterSeconds}s and try again.`,
      retryAfterSeconds: acctRl.retryAfterSeconds,
    };
  }
  const ipRl = checkRateLimit(`otp-issue-ip:${ipHash}`, 15, 15 * 60 * 1000);
  if (!ipRl.allowed) {
    return {
      sent: false,
      errorCode: "RATE_LIMITED",
      error: `Too many OTP requests from this network. Please wait ${ipRl.retryAfterSeconds}s.`,
      retryAfterSeconds: ipRl.retryAfterSeconds,
    };
  }

  // Check active lockout for this email + purpose
  const now = new Date();
  const locked = await prisma.otpChallenge.findFirst({
    where: {
      targetEmail: email,
      purpose: params.purpose,
      lockedUntil: { gt: now },
    },
    orderBy: { createdAt: "desc" },
  });
  if (locked?.lockedUntil) {
    const waitSecs = Math.max(1, Math.ceil((locked.lockedUntil.getTime() - now.getTime()) / 1000));
    return {
      sent: false,
      errorCode: "LOCKED_OUT",
      error: `Verification is temporarily locked after repeated failures. Try again in ${waitSecs}s.`,
      retryAfterSeconds: waitSecs,
    };
  }

  // Enforce 60s resend cooldown
  const cooldownCutoff = new Date(now.getTime() - OTP_RESEND_COOLDOWN_MS);
  const recent = await prisma.otpChallenge.findFirst({
    where: {
      targetEmail: email,
      purpose: params.purpose,
      createdAt: { gt: cooldownCutoff },
    },
    orderBy: { createdAt: "desc" },
  });
  if (recent) {
    const waitSecs = Math.max(
      1,
      Math.ceil((recent.createdAt.getTime() + OTP_RESEND_COOLDOWN_MS - now.getTime()) / 1000)
    );
    return {
      sent: false,
      errorCode: "COOLDOWN",
      error: `Please wait ${waitSecs}s before requesting another OTP.`,
      retryAfterSeconds: waitSecs,
    };
  }

  // Never pretend OTP delivery works when SMTP is unconfigured
  if (!isSmtpConfigured()) {
    return {
      sent: false,
      errorCode: "SMTP_NOT_CONFIGURED",
      error:
        "Email delivery (SMTP) is not configured yet. Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM in .env to send OTP codes.",
    };
  }

  // Invalidate any previous unconsumed challenges for this email + purpose
  await prisma.otpChallenge.updateMany({
    where: {
      targetEmail: email,
      purpose: params.purpose,
      consumedAt: null,
      invalidatedAt: null,
    },
    data: { invalidatedAt: now },
  });

  if (params.skipEmailSendIfMissingUser && !params.userId) {
    // Do not leak whether an email belongs to an account.
    return { sent: true };
  }

  const code = generateOtpCode();
  const codeHash = hashOtp(code, email, params.purpose);
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);

  const challenge = await prisma.otpChallenge.create({
    data: {
      userId: params.userId ?? null,
      targetEmail: email,
      purpose: params.purpose,
      codeHash,
      attempts: 0,
      maxAttempts: OTP_MAX_ATTEMPTS,
      expiresAt,
      ipHash,
      metadata: params.metadata,
    },
  });

  const subject = `NORYVANTA Security Code: ${purposeLabel(params.purpose)}`;
  const text = [
    `Hello,`,
    ``,
    `Your NORYVANTA one-time verification code is: ${code}`,
    ``,
    `Purpose: ${purposeLabel(params.purpose)}`,
    `This code expires in 5 minutes and can only be used once.`,
    ``,
    `If you did not request this code, ignore this message and review your account security.`,
    ``,
    `— NORYVANTA (Noryvanta Global Private Limited)`,
  ].join("\n");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #E5EAF0;border-radius:12px;color:#172D42;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0E7886;margin:0 0 8px;">NORYVANTA SECURITY</p>
      <h2 style="font-size:20px;margin:0 0 12px;color:#123653;">${purposeLabel(params.purpose)}</h2>
      <p style="font-size:14px;line-height:1.5;margin:0 0 16px;">Use this single-use verification code within <strong>5 minutes</strong>:</p>
      <div style="font-size:28px;font-weight:800;letter-spacing:0.28em;text-align:center;padding:16px;background:#F5F8FA;border:1px solid #E5EAF0;border-radius:10px;color:#123653;">${code}</div>
      <p style="font-size:12px;color:#52606F;margin:16px 0 0;">If you did not request this code, you can safely ignore this email.</p>
      <p style="font-size:11px;color:#6B7785;margin:16px 0 0;">Operated by Noryvanta Global Private Limited</p>
    </div>
  `;

  const sent = await sendEmail({ to: email, subject, text, html });
  if (!sent.sent) {
    // Invalidate challenge immediately if email delivery failed
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { invalidatedAt: new Date() },
    });
    return {
      sent: false,
      errorCode: sent.errorCode || "SMTP_SEND_FAILED",
      error: sent.error || "Unable to deliver OTP email.",
    };
  }

  await recordAuditLog({
    actorId: params.userId ?? null,
    actorEmail: email,
    action: "OTP_REQUESTED",
    entityType: "OtpChallenge",
    entityId: challenge.id,
    details: { purpose: params.purpose },
    ipAddress: params.ip,
  });

  return { sent: true };
}

export interface VerifyOtpResult {
  valid: boolean;
  challengeId?: string;
  userId?: string | null;
  errorCode?: "INVALID_FORMAT" | "NOT_FOUND" | "EXPIRED" | "LOCKED_OUT" | "INVALID_CODE";
  error?: string;
  attemptsRemaining?: number;
}

export async function verifyOtpChallenge(params: {
  targetEmail: string;
  purpose: OtpPurpose;
  code: string;
  ip: string;
  consume?: boolean;
}): Promise<VerifyOtpResult> {
  const email = params.targetEmail.trim().toLowerCase();
  const cleanCode = params.code.trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    return {
      valid: false,
      errorCode: "INVALID_FORMAT",
      error: "Enter a valid 6-digit verification code.",
    };
  }

  const now = new Date();
  const challenge = await prisma.otpChallenge.findFirst({
    where: {
      targetEmail: email,
      purpose: params.purpose,
      consumedAt: null,
      invalidatedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!challenge) {
    return {
      valid: false,
      errorCode: "NOT_FOUND",
      error: "No active verification code found. Request a new code.",
    };
  }

  if (challenge.lockedUntil && challenge.lockedUntil > now) {
    return {
      valid: false,
      errorCode: "LOCKED_OUT",
      error: "Too many invalid attempts. Please wait before requesting a new code.",
    };
  }

  if (challenge.expiresAt <= now) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { invalidatedAt: now },
    });
    return {
      valid: false,
      errorCode: "EXPIRED",
      error: "This verification code has expired. Request a new code.",
    };
  }

  if (challenge.attempts >= challenge.maxAttempts) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: {
        invalidatedAt: now,
        lockedUntil: new Date(now.getTime() + OTP_LOCKOUT_MS),
      },
    });
    return {
      valid: false,
      errorCode: "LOCKED_OUT",
      error: "Maximum verification attempts exceeded. Temporarily locked for 15 minutes.",
    };
  }

  const expectedHash = hashOtp(cleanCode, email, params.purpose);
  const ok = constantTimeHexEqual(expectedHash, challenge.codeHash);

  if (!ok) {
    const nextAttempts = challenge.attempts + 1;
    const lockNow = nextAttempts >= challenge.maxAttempts;
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: {
        attempts: nextAttempts,
        ...(lockNow
          ? { invalidatedAt: now, lockedUntil: new Date(now.getTime() + OTP_LOCKOUT_MS) }
          : {}),
      },
    });
    await recordAuditLog({
      actorId: challenge.userId,
      actorEmail: email,
      action: "OTP_VERIFICATION_FAILED",
      entityType: "OtpChallenge",
      entityId: challenge.id,
      details: { purpose: params.purpose, attempt: nextAttempts, locked: lockNow },
      ipAddress: params.ip,
    });
    return {
      valid: false,
      errorCode: lockNow ? "LOCKED_OUT" : "INVALID_CODE",
      error: lockNow
        ? "Maximum verification attempts exceeded. Temporarily locked for 15 minutes."
        : "Invalid verification code.",
      attemptsRemaining: Math.max(0, challenge.maxAttempts - nextAttempts),
    };
  }

  if (params.consume !== false) {
    // Atomic single-use guard to prevent replay races
    const updated = await prisma.otpChallenge.updateMany({
      where: {
        id: challenge.id,
        consumedAt: null,
        invalidatedAt: null,
      },
      data: { consumedAt: now },
    });
    if (updated.count === 0) {
      return {
        valid: false,
        errorCode: "NOT_FOUND",
        error: "Verification code has already been used.",
      };
    }
  }

  return {
    valid: true,
    challengeId: challenge.id,
    userId: challenge.userId,
  };
}
