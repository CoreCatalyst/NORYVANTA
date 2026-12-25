import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactInquirySchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  verifyCsrfOrigin,
} from "@/lib/security";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin permission required." }, { status: 403 });
  }
  try {
    const inquiries = await prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        attachment: { select: { id: true, originalName: true, sizeBytes: true } },
      },
      take: 200,
    });
    return NextResponse.json({ inquiries });
  } catch (err) {
    return handleApiError(err, "Unable to load inquiries.");
  }
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`inquiry:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes before trying again." },
      { status: 429 }
    );
  }

  try {
    const body = await parseJsonBody(req);
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please review highlighted fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const recentDuplicate = await prisma.inquiry.findFirst({
      where: {
        email: d.email.toLowerCase(),
        subject: d.subject,
        createdAt: { gte: new Date(Date.now() - 60 * 1000) },
      },
      select: { id: true },
    });
    if (recentDuplicate) {
      return NextResponse.json(
        { error: "A duplicate inquiry was just received. Please wait a minute before resubmitting." },
        { status: 409 }
      );
    }

    if (d.attachmentId) {
      const file = await prisma.uploadedFile.findUnique({ where: { id: d.attachmentId } });
      if (!file || file.category !== "inquiry") {
        return NextResponse.json({ error: "Invalid attachment reference." }, { status: 400 });
      }
    }

    const created = await prisma.inquiry.create({
      data: {
        inquiryType: d.inquiryType,
        fullName: d.fullName,
        email: d.email.toLowerCase(),
        phone: d.phone || null,
        company: d.company || null,
        subject: d.subject,
        message: d.message,
        category: d.category || null,
        projectName: d.projectName || null,
        businessType: d.businessType || null,
        serviceRequired: d.serviceRequired || null,
        estimatedBudget: d.estimatedBudget || null,
        timeline: d.timeline || null,
        attachmentId: d.attachmentId || null,
        sourcePath: d.sourcePath || null,
        ipHash: hashIp(ip),
      },
      select: { id: true, status: true, createdAt: true },
    });

    return NextResponse.json(
      {
        id: created.id,
        status: created.status,
        message: "Thank you. Your inquiry has been received and logged for our team.",
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(
      err,
      "Unable to save your inquiry right now. Please confirm PostgreSQL is connected."
    );
  }
}
