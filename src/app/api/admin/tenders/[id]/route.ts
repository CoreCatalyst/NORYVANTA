import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, recordAuditLog } from "@/lib/auth";
import { tenderSchema } from "@/lib/validations";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requirePermission("manage_tenders");
  if (!staff) {
    return NextResponse.json({ error: "Tender management permission required." }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const body = (await parseJsonBody(req)) as Record<string, unknown>;

    if (
      body.quickAction === "addUpdate" &&
      typeof body.title === "string" &&
      typeof body.note === "string" &&
      body.title.trim().length >= 3 &&
      body.note.trim().length >= 3
    ) {
      const update = await prisma.tenderUpdate.create({
        data: { tenderId: id, title: body.title.trim().slice(0, 160), note: body.note.trim().slice(0, 2000) },
      });
      await recordAuditLog({
        actorId: staff.id,
        actorEmail: staff.email,
        action: "TENDER_UPDATE_ADDED",
        entityType: "GovernmentTender",
        entityId: id,
        ipAddress: getClientIp(req),
      });
      return NextResponse.json({ update });
    }

    const parsed = tenderSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid tender update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const canVerify = staff.role === "SUPER_ADMIN" || staff.role === "ADMIN";
    const updated = await prisma.governmentTender.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.department !== undefined ? { department: d.department } : {}),
        ...(d.referenceNumber !== undefined ? { referenceNumber: d.referenceNumber } : {}),
        ...(d.state !== undefined ? { state: d.state } : {}),
        ...(d.location !== undefined ? { location: d.location } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.summary !== undefined ? { summary: d.summary } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.eligibility !== undefined ? { eligibility: d.eligibility || null } : {}),
        ...(d.estimatedValue !== undefined ? { estimatedValue: d.estimatedValue || null } : {}),
        ...(d.publishedDate ? { publishedDate: new Date(d.publishedDate) } : {}),
        ...(d.closingDate ? { closingDate: new Date(d.closingDate) } : {}),
        ...(d.officialUrl !== undefined ? { officialUrl: d.officialUrl } : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.isPublished !== undefined ? { isPublished: d.isPublished } : {}),
        ...(d.isDemo !== undefined ? { isDemo: d.isDemo } : {}),
        ...(canVerify && d.isVerified !== undefined ? { isVerified: d.isVerified } : {}),
      },
    });

    await recordAuditLog({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "TENDER_UPDATED",
      entityType: "GovernmentTender",
      entityId: updated.id,
      details: { status: updated.status, isVerified: updated.isVerified, isPublished: updated.isPublished },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ tender: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update tender.");
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requirePermission("manage_tenders");
  if (!staff || (staff.role !== "SUPER_ADMIN" && staff.role !== "ADMIN")) {
    return NextResponse.json({ error: "Admin permission required to delete tenders." }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    await prisma.governmentTender.delete({ where: { id } });
    await recordAuditLog({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "TENDER_DELETED",
      entityType: "GovernmentTender",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err, "Tender not found.");
  }
}
