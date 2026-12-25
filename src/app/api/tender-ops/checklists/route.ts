import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requirePermission } from "@/lib/auth";
import { verifyCsrfOrigin } from "@/lib/security";
import { DEFAULT_BID_CHECKLIST_TEMPLATES } from "@/lib/tender-engine";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const initSchema = z.object({
  mode: z.literal("init"),
  tenderId: z.string().trim().min(1),
});

const toggleSchema = z.object({
  id: z.string().trim().min(1),
  completed: z.boolean().optional(),
  notes: z.string().trim().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("manage_tenders");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  try {
    const parsed = initSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checklist request." }, { status: 400 });
    }

    const existing = await prisma.tenderChecklistItem.count({
      where: { tenderId: parsed.data.tenderId },
    });
    if (existing > 0) {
      const items = await prisma.tenderChecklistItem.findMany({
        where: { tenderId: parsed.data.tenderId },
        orderBy: { createdAt: "asc" },
      });
      return NextResponse.json({ items });
    }

    await prisma.tenderChecklistItem.createMany({
      data: DEFAULT_BID_CHECKLIST_TEMPLATES.map((tpl) => ({
        tenderId: parsed.data.tenderId,
        section: tpl.section,
        label: tpl.label,
        templateType: tpl.templateType,
      })),
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "BID_CHECKLIST_INITIALIZED",
      entityType: "GovernmentTender",
      entityId: parsed.data.tenderId,
    });

    const items = await prisma.tenderChecklistItem.findMany({
      where: { tenderId: parsed.data.tenderId },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ items }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to initialize checklist.");
  }
}

export async function PATCH(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("manage_tenders");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  try {
    const parsed = toggleSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checklist update." }, { status: 400 });
    }
    const updated = await prisma.tenderChecklistItem.update({
      where: { id: parsed.data.id },
      data: {
        ...(parsed.data.completed !== undefined ? { completed: parsed.data.completed } : {}),
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      },
    });
    return NextResponse.json({ item: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update checklist item.");
  }
}
