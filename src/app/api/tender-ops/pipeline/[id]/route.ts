import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { verifyCsrfOrigin } from "@/lib/security";
import { TENDER_PIPELINE_STAGES } from "@/lib/tender-engine";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const patchSchema = z.object({
  pipelineStage: z.enum(TENDER_PIPELINE_STAGES).optional(),
  submissionPortal: z.string().trim().max(200).optional().or(z.literal("")),
  submissionRef: z.string().trim().max(120).optional().or(z.literal("")),
  submittedAt: z.string().optional().or(z.literal("")),
  bidValueNumeric: z.coerce.number().min(0).nullable().optional(),
  awardedValueNumeric: z.coerce.number().min(0).nullable().optional(),
  emdAmount: z.coerce.number().min(0).nullable().optional(),
  emdStatus: z.string().trim().max(60).optional().or(z.literal("")),
  resultSummary: z.string().trim().max(600).optional().or(z.literal("")),
  remarks: z.string().trim().max(1200).optional().or(z.literal("")),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("manage_tenders");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { id } = await context.params;
  try {
    const parsed = patchSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid pipeline update." }, { status: 400 });
    }
    const d = parsed.data;

    const touchesFinancials =
      d.bidValueNumeric !== undefined ||
      d.awardedValueNumeric !== undefined ||
      d.emdAmount !== undefined ||
      d.emdStatus !== undefined;

    if (touchesFinancials && !hasPermission(user.role, "view_financial_bid")) {
      return NextResponse.json(
        { error: "Finance / Bid financial permission required." },
        { status: 403 }
      );
    }

    const updated = await prisma.governmentTender.update({
      where: { id },
      data: {
        ...(d.pipelineStage ? { pipelineStage: d.pipelineStage } : {}),
        ...(d.submissionPortal !== undefined ? { submissionPortal: d.submissionPortal || null } : {}),
        ...(d.submissionRef !== undefined ? { submissionRef: d.submissionRef || null } : {}),
        ...(d.submittedAt !== undefined ? { submittedAt: d.submittedAt ? new Date(d.submittedAt) : null } : {}),
        ...(d.bidValueNumeric !== undefined ? { bidValueNumeric: d.bidValueNumeric } : {}),
        ...(d.awardedValueNumeric !== undefined ? { awardedValueNumeric: d.awardedValueNumeric } : {}),
        ...(d.emdAmount !== undefined ? { emdAmount: d.emdAmount } : {}),
        ...(d.emdStatus !== undefined ? { emdStatus: d.emdStatus || null } : {}),
        ...(d.resultSummary !== undefined ? { resultSummary: d.resultSummary || null } : {}),
        ...(d.remarks !== undefined ? { remarks: d.remarks || null } : {}),
      },
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "TENDER_PIPELINE_UPDATED",
      entityType: "GovernmentTender",
      entityId: updated.id,
      details: { pipelineStage: updated.pipelineStage },
    });

    return NextResponse.json({ tender: updated });
  } catch (err) {
    return handleApiError(err, "Unable to update tender pipeline.");
  }
}
