import { NextResponse, type NextRequest } from "next/server";
import { OtpPurpose } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  verifyCsrfOrigin,
  verifyPassword,
} from "@/lib/security";
import {
  createPending2faCookie,
  createSession,
  recordAuditLog,
  recordLoginEvent,
} from "@/lib/auth";
import { issueOtpChallenge } from "@/lib/otp";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  if (!domain) return "***";
  const prefix = local.slice(0, 2);
  return `${prefix}${"*".repeat(Math.max(2, local.length - 2))}@${domain}`;
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || undefined;
  const limit = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await parseJsonBody(req);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const acctLimit = checkRateLimit(`login-acct:${email}`, 5, 15 * 60 * 1000);
    if (!acctLimit.allowed) {
      return NextResponse.json(
        { error: `Account temporarily throttled. Try again in ${acctLimit.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      await recordLoginEvent({
        userId: user?.id ?? null,
        email,
        method: "password",
        success: false,
        reason: !user ? "ACCOUNT_NOT_FOUND" : "ACCOUNT_DISABLED",
        ipAddress: ip,
        userAgent: ua,
      });
      await recordAuditLog({
        actorId: user?.id ?? null,
        actorEmail: email,
        action: "LOGIN_FAILED",
        entityType: "User",
        entityId: user?.id ?? null,
        details: { reason: "INVALID_CREDENTIALS_OR_DISABLED" },
        ipAddress: ip,
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      await recordLoginEvent({
        userId: user.id,
        email: user.email,
        method: "password",
        success: false,
        reason: "ACCOUNT_LOCKED",
        ipAddress: ip,
        userAgent: ua,
      });
      return NextResponse.json(
        { error: "Account temporarily locked due to repeated failed attempts. Try again later." },
        { status: 423 }
      );
    }

    if (!user.hasLocalPassword) {
      return NextResponse.json(
        { error: "This account uses OAuth sign-in. Continue with your linked provider." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      const nextCount = user.failedLoginCount + 1;
      const shouldLock = nextCount >= MAX_FAILED_LOGINS;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginCount: shouldLock ? 0 : nextCount,
          ...(shouldLock ? { lockedUntil: new Date(now.getTime() + LOCKOUT_DURATION_MS) } : {}),
        },
      });
      await recordLoginEvent({
        userId: user.id,
        email: user.email,
        method: "password",
        success: false,
        reason: shouldLock ? "LOCKED_AFTER_FAILURES" : "BAD_PASSWORD",
        ipAddress: ip,
        userAgent: ua,
      });
      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: "LOGIN_FAILED",
        entityType: "User",
        entityId: user.id,
        details: { locked: shouldLock },
        ipAddress: ip,
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // Clear failed counter on successful password check
    if (user.failedLoginCount > 0 || user.lockedUntil) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginCount: 0, lockedUntil: null },
      });
    }

    // Two-step verification via email OTP if enabled
    if (user.twoFactorEmailEnabled) {
      const otpResult = await issueOtpChallenge({
        userId: user.id,
        targetEmail: user.email,
        purpose: OtpPurpose.ADMIN_LOGIN_2FA,
        emailVariant: "2fa",
        ip,
      });
      if (!otpResult.sent) {
        const status = otpResult.errorCode === "SMTP_NOT_CONFIGURED" ? 503 : otpResult.errorCode === "COOLDOWN" || otpResult.errorCode === "RATE_LIMITED" ? 429 : 503;
        return NextResponse.json(
          { error: otpResult.error || "Unable to send verification code." },
          { status }
        );
      }

      await createPending2faCookie({
        userId: user.id,
        email: user.email,
        method: "password",
        redirectTo: "/admin",
      });

      return NextResponse.json({
        requiresTwoFactor: true,
        emailMasked: maskEmail(user.email),
        message: "A 6-digit verification code has been sent to your registered email.",
      });
    }

    await createSession({
      userId: user.id,
      ipAddress: ip,
      userAgent: ua,
      authMethod: "password",
    });

    await recordLoginEvent({
      userId: user.id,
      email: user.email,
      method: "password",
      success: true,
      ipAddress: ip,
      userAgent: ua,
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "LOGIN_SUCCESS",
      entityType: "User",
      entityId: user.id,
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
    });
  } catch (err) {
    return handleApiError(
      err,
      "Unable to sign in right now. Verify PostgreSQL is running and configured in .env."
    );
  }
}
