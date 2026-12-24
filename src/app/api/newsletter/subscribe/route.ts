import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { newsletterSchema } from "@/lib/validations";
import {
  checkRateLimit,
  generateSecureToken,
  getClientIp,
  verifyCsrfOrigin,
} from "@/lib/security";
import { getSiteUrl } from "@/lib/company-config";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`newsletter:${ip}`, 6, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please enter a valid email." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const verifyToken = generateSecureToken(20);
    const unsubToken = generateSecureToken(20);

    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    if (existing && !existing.unsubscribedAt && existing.verified) {
      return NextResponse.json({
        message: "This email is already subscribed and verified.",
      });
    }

    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: {
        consentAccepted: true,
        verified: false,
        verificationToken: verifyToken,
        unsubscribedAt: null,
      },
      create: {
        email,
        consentAccepted: true,
        verified: false,
        verificationToken: verifyToken,
        unsubscribeToken: unsubToken,
      },
    });

    // Note: In production, dispatch verifyUrl via SMTP/Resend.
    const siteUrl = getSiteUrl();
    return NextResponse.json(
      {
        message:
          "Subscription recorded. Confirm your email via the verification link (SMTP dispatch pending production setup).",
        ...(process.env.NODE_ENV !== "production"
          ? { devVerifyUrl: `${siteUrl}/api/newsletter/verify?token=${verifyToken}` }
          : {}),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Newsletter error:", err);
    return NextResponse.json(
      { error: "Subscription unavailable right now. Ensure PostgreSQL is connected." },
      { status: 503 }
    );
  }
}
