import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, recordAuditLog } from "@/lib/auth";
import { jobPostingSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

export async function GET() {
  const staff = await requireStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const jobs = await prisma.jobPosting.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { applications: true } } },
  });
  return NextResponse.json({ jobs });
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requireStaff();
  if (!staff) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const parsed = jobPostingSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid job posting." },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const created = await prisma.jobPosting.create({
    data: {
      slug: `${slugify(d.title)}-${Date.now().toString(36).slice(-4)}`,
      title: d.title,
      department: d.department,
      location: d.location,
      employmentType: d.employmentType,
      experience: d.experience,
      description: d.description,
      responsibilities: d.responsibilities,
      requiredSkills: d.requiredSkills,
      isActive: d.isActive,
      isDemo: d.isDemo,
      closingDate: d.closingDate ? new Date(d.closingDate) : null,
    },
  });
  await recordAuditLog({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "JOB_CREATED",
    entityType: "JobPosting",
    entityId: created.id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ job: created }, { status: 201 });
}
