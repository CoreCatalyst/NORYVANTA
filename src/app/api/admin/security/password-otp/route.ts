import { NextResponse, type NextRequest } from "next/server";
import { OtpPurpose } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";
import { issueOtpChallenge } from "@/lib/otp";
import { getClientIp, verifyCsrfOrigin, verifyPassword } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const schema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const actor = await requireStaff();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const parsed = schema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Current password required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: actor.id } });
    if (!user || !user.hasLocalPassword) {
      return NextResponse.json(
        { error: "This account does not have a local password configured." },
        { status: 400 }
      );
    }

    const matches = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }

    const otpRes = await issueOtpChallenge({
      userId: user.id,
      targetEmail: user.email,
      purpose: OtpPurpose.PASSWORD_CHANGE,
      ip: getClientIp(req),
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

    return NextResponse.json({
      ok: true,
      message: "A 6-digit confirmation OTP has been sent to your registered email.",
    });
  } catch (err) {
    return handleApiError(err, "Unable to send password change OTP.");
  }
}
