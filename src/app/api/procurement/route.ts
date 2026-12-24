import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requirePermission } from "@/lib/auth";
import { verifyCsrfOrigin } from "@/lib/security";
import { slugify } from "@/lib/utils";

const createRfpSchema = z.object({
  referenceCode: z.string().trim().min(3).max(60),
  title: z.string().trim().min(5).max(180),
  category: z.string().trim().min(2).max(100),
  summary: z.string().trim().min(10).max(500),
  specification: z.string().trim().min(15).max(8000),
  budgetRange: z.string().trim().max(80).optional().or(z.literal("")),
  closingDate: z.string().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "OPEN", "CLOSED", "AWARDED", "CANCELLED"]).default("OPEN"),
  isPublished: z.boolean().default(true),
});

export async function GET() {
  try {
    const notices = await prisma.procurementNotice.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ notices });
  } catch {
    return NextResponse.json({ notices: [] });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("manage_rfp");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const parsed = createRfpSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid RFP fields." },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const notice = await prisma.procurementNotice.create({
    data: {
      slug: `${slugify(d.title)}-${slugify(d.referenceCode)}`,
      referenceCode: d.referenceCode,
      title: d.title,
      category: d.category,
      summary: d.summary,
      specification: d.specification,
      budgetRange: d.budgetRange || null,
      closingDate: d.closingDate ? new Date(d.closingDate) : null,
      status: d.status,
      isPublished: d.isPublished,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    action: "PROCUREMENT_RFP_CREATED",
    entityType: "ProcurementNotice",
    entityId: notice.id,
    details: { referenceCode: notice.referenceCode },
  });

  return NextResponse.json({ notice }, { status: 201 });
}
