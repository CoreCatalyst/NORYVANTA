import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { verifyCsrfOrigin } from "@/lib/security";
import { evaluateBidDecision } from "@/lib/tender-engine";

const createEvalSchema = z.object({
  tenderId: z.string().trim().min(1),
  eligibilityScore: z.coerce.number().int().min(0).max(10),
  projectFeasibility: z.coerce.number().int().min(0).max(10),
  technicalReadiness: z.coerce.number().int().min(0).max(10),
  financialFeasibility: z.coerce.number().int().min(0).max(10),
  competitionLevel: z.coerce.number().int().min(0).max(10),
  submissionTimeScore: z.coerce.number().int().min(0).max(10),
  resourceAvailability: z.coerce.number().int().min(0).max(10),
  businessOpportunity: z.coerce.number().int().min(0).max(10),
});

const approveSchema = z.object({
  evaluationId: z.string().trim().min(1),
  action: z.enum(["Approved", "Rejected"]),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("evaluate_bid");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const parsed = createEvalSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bid evaluation scores." }, { status: 400 });
  }

  const d = parsed.data;
  const result = evaluateBidDecision(d);

  const created = await prisma.tenderBidEvaluation.create({
    data: {
      ...d,
      weightedScore: result.weightedScore,
      recommendation: result.recommendation,
      rationale: result.rationale,
      evaluatorEmail: user.email,
      managementStatus: "Pending Approval",
    },
  });

  await prisma.governmentTender.update({
    where: { id: d.tenderId },
    data: {
      bidDecision: result.recommendation,
      decisionScore: result.weightedScore,
      decisionReason: result.rationale,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    action: "BID_EVALUATION_CREATED",
    entityType: "TenderBidEvaluation",
    entityId: created.id,
    details: { score: result.weightedScore, recommendation: result.recommendation },
  });

  return NextResponse.json({ evaluation: created }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("approve_bid");
  if (!user || !hasPermission(user.role, "approve_bid")) {
    return NextResponse.json(
      { error: "Management/Director approval permission required." },
      { status: 403 }
    );
  }

  const parsed = approveSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid approval action." }, { status: 400 });
  }

  const updated = await prisma.tenderBidEvaluation.update({
    where: { id: parsed.data.evaluationId },
    data: {
      managementStatus: parsed.data.action,
      approvedByEmail: user.email,
      approvedAt: new Date(),
    },
  });

  if (parsed.data.action === "Approved") {
    await prisma.governmentTender.update({
      where: { id: updated.tenderId },
      data: {
        pipelineStage: "BID_APPROVED",
        approvedById: user.id,
        approvedAt: new Date(),
      },
    });
  }

  await recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    action: `BID_${parsed.data.action.toUpperCase()}`,
    entityType: "TenderBidEvaluation",
    entityId: updated.id,
    details: { tenderId: updated.tenderId },
  });

  return NextResponse.json({ evaluation: updated });
}
