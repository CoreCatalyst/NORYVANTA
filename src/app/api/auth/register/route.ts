import { NextResponse, type NextRequest } from "next/server";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { registerClientSchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  hashPassword,
  verifyCsrfOrigin,
} from "@/lib/security";
import { createSession, recordAuditLog } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`register:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Registration rate limit reached. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = registerClientSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name,
        companyName: parsed.data.companyName,
        passwordHash,
        role: UserRole.CLIENT, // strictly CLIENT on self-registration
        isActive: true,
      },
      select: { id: true, email: true, name: true, role: true, companyName: true },
    });

    await createSession({
      userId: user.id,
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || undefined,
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "CLIENT_REGISTERED",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Unable to create account. Ensure PostgreSQL is connected." },
      { status: 503 }
    );
  }
}
