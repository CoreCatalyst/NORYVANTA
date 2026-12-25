import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  verifyCsrfOrigin,
  verifyPassword,
} from "@/lib/security";
import { createSession, recordAuditLog } from "@/lib/auth";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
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
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await createSession({
      userId: user.id,
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || undefined,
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
