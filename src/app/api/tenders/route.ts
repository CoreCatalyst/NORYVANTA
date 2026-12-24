import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPublishedTenders } from "@/lib/data";
import { requireStaff, recordAuditLog } from "@/lib/auth";
import { tenderSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const result = await getPublishedTenders({
    q: sp.get("q") || undefined,
    state: sp.get("state") || undefined,
    department: sp.get("department") || undefined,
    category: sp.get("category") || undefined,
    status: sp.get("status") || undefined,
    closingBefore: sp.get("closingBefore") || undefined,
  });
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requireStaff();
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = tenderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid tender data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.title) || "tender";
    const slug = `${baseSlug}-${slugify(d.referenceNumber)}`;

    // Enforce: only SUPER_ADMIN or ADMIN may flag a tender as verified
    const canVerify = staff.role === "SUPER_ADMIN" || staff.role === "ADMIN";
    const isVerified = canVerify ? d.isVerified : false;

    const created = await prisma.governmentTender.create({
      data: {
        slug,
        title: d.title,
        department: d.department,
        referenceNumber: d.referenceNumber,
        state: d.state,
        location: d.location,
        category: d.category,
        summary: d.summary,
        description: d.description,
        eligibility: d.eligibility || null,
        estimatedValue: d.estimatedValue || null,
        publishedDate: new Date(d.publishedDate),
        closingDate: new Date(d.closingDate),
        officialUrl: d.officialUrl,
        status: d.status,
        isVerified,
        isDemo: isVerified ? false : d.isDemo,
        isPublished: d.isPublished,
      },
    });

    await recordAuditLog({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "TENDER_CREATED",
      entityType: "GovernmentTender",
      entityId: created.id,
      details: { referenceNumber: created.referenceNumber, isVerified: created.isVerified },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ tender: created }, { status: 201 });
  } catch (err) {
    console.error("Create tender error:", err);
    return NextResponse.json(
      { error: "Unable to create tender. Reference number may already exist." },
      { status: 400 }
    );
  }
}
