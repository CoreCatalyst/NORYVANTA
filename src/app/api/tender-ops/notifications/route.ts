import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const createSchema = z.object({
  tenderId: z.string().trim().optional().or(z.literal("")),
  type: z.enum([
    "CLOSING_DATE",
    "PRE_BID_MEETING",
    "DOCUMENT_EXPIRY",
    "EMD_PAYMENT",
    "TECH_BID_DEADLINE",
    "FIN_BID_DEADLINE",
    "GENERAL",
  ]),
  title: z.string().trim().min(3).max(160),
  message: z.string().trim().min(5).max(500),
  dueDate: z.string().optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("manage_notifications");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  try {
    const parsed = createSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reminder fields." }, { status: 400 });
    }
    const d = parsed.data;
    const created = await prisma.tenderNotification.create({
      data: {
        tenderId: d.tenderId || null,
        type: d.type,
        title: d.title,
        message: d.message,
        dueDate: d.dueDate ? new Date(d.dueDate) : null,
        emailStatus: process.env.SMTP_HOST ? "PENDING_SMTP" : "SKIPPED",
      },
    });
    return NextResponse.json({ notification: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to create reminder.");
  }
}

export async function PATCH(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("view_tender_ops");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  try {
    const body = (await parseJsonBody(req)) as Record<string, unknown>;
    if (typeof body.id !== "string") {
      return NextResponse.json({ error: "Notification id required." }, { status: 400 });
    }
    const updated = await prisma.tenderNotification.update({
      where: { id: body.id },
      data: { isRead: Boolean(body.isRead) },
    });
    return NextResponse.json({ notification: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update notification.");
  }
}
