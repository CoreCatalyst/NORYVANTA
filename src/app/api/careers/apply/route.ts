import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jobApplicationSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp, verifyCsrfOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = getClientIp(req);
  const limit = checkRateLimit(`apply:${ip}`, 6, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many applications submitted recently. Please wait." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = jobApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please review your application fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const job = await prisma.jobPosting.findFirst({
      where: { id: d.jobId, isActive: true },
    });
    if (!job) {
      return NextResponse.json(
        { error: "This position is no longer accepting applications." },
        { status: 404 }
      );
    }

    if (d.resumeFileId) {
      const file = await prisma.uploadedFile.findUnique({ where: { id: d.resumeFileId } });
      if (!file || file.category !== "resume") {
        return NextResponse.json({ error: "Invalid resume attachment." }, { status: 400 });
      }
    }

    const created = await prisma.jobApplication.create({
      data: {
        jobId: job.id,
        fullName: d.fullName,
        email: d.email.toLowerCase(),
        phone: d.phone,
        location: d.location || null,
        portfolioUrl: d.portfolioUrl || null,
        experienceYrs: d.experienceYrs || null,
        coverNote: d.coverNote,
        resumeFileId: d.resumeFileId || null,
      },
      select: { id: true, status: true, createdAt: true },
    });

    return NextResponse.json(
      {
        id: created.id,
        message: "Application received! Our team will review your submission carefully.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Application error:", err);
    return NextResponse.json(
      { error: "Unable to submit application. Ensure PostgreSQL is connected." },
      { status: 503 }
    );
  }
}
