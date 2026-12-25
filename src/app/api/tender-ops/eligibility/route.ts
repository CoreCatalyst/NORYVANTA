import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requirePermission } from "@/lib/auth";
import { verifyCsrfOrigin } from "@/lib/security";
import { evaluateTenderEligibility } from "@/lib/tender-engine";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const schema = z.object({
  tenderId: z.string().trim().min(1),
  requiredTurnoverInr: z.coerce.number().min(0).nullable().optional(),
  requiredMinYears: z.coerce.number().int().min(0).max(50).nullable().optional(),
  requiresGst: z.boolean().default(true),
  requiresPan: z.boolean().default(true),
  requiresUdyam: z.boolean().default(false),
  requiresDpiit: z.boolean().default(false),
  requiredCertifications: z.array(z.string().trim().max(80)).max(25).default([]),
  requiredGeography: z.string().trim().max(120).optional().or(z.literal("")),
  emdAmountInr: z.coerce.number().min(0).nullable().optional(),
  tenderFee: z.string().trim().max(80).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("check_eligibility");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  try {
    const parsed = schema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid eligibility input." }, { status: 400 });
    }
    const d = parsed.data;
    const profile = await prisma.companyEligibilityProfile.findUnique({ where: { id: "default" } });

    const evaluation = evaluateTenderEligibility(
      {
        isIncorporated: profile?.isIncorporated ?? false,
        incorporationDate: profile?.incorporationDate ?? null,
        companyAgeYears: profile?.companyAgeYears ?? null,
        annualTurnoverInr: profile?.annualTurnoverInr ? Number(profile.annualTurnoverInr) : null,
        netWorthInr: profile?.netWorthInr ? Number(profile.netWorthInr) : null,
        yearsExperience: profile?.yearsExperience ?? null,
        similarWorksCount: profile?.similarWorksCount ?? null,
        hasGst: profile?.hasGst ?? true,
        hasPan: profile?.hasPan ?? false,
        hasUdyam: profile?.hasUdyam ?? false,
        hasDpiit: profile?.hasDpiit ?? false,
        certifications: profile?.certifications ?? [],
        operatingStates: profile?.operatingStates ?? ["Maharashtra"],
        profileVerified: profile?.profileVerified ?? false,
      },
      {
        requiredTurnoverInr: d.requiredTurnoverInr ?? null,
        requiredMinYears: d.requiredMinYears ?? null,
        requiresGst: d.requiresGst,
        requiresPan: d.requiresPan,
        requiresUdyam: d.requiresUdyam,
        requiresDpiit: d.requiresDpiit,
        requiredCertifications: d.requiredCertifications,
        requiredGeography: d.requiredGeography || null,
        emdAmountInr: d.emdAmountInr ?? null,
        tenderFee: d.tenderFee || null,
      }
    );

    await prisma.governmentTender.update({
      where: { id: d.tenderId },
      data: {
        eligibilityStatus: evaluation.result,
        eligibilityNotes: evaluation.summary,
        requiredTurnoverInr: d.requiredTurnoverInr ?? null,
        requiredMinYears: d.requiredMinYears ?? null,
        requiresGst: d.requiresGst,
        requiresPan: d.requiresPan,
        requiresUdyam: d.requiresUdyam,
        requiresDpiit: d.requiresDpiit,
        requiredCertifications: d.requiredCertifications,
        requiredGeography: d.requiredGeography || null,
        emdAmount: d.emdAmountInr ?? null,
        tenderFee: d.tenderFee || null,
      },
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "TENDER_ELIGIBILITY_CHECKED",
      entityType: "GovernmentTender",
      entityId: d.tenderId,
      details: { result: evaluation.result },
    });

    return NextResponse.json({ evaluation });
  } catch (err) {
    return handleApiError(err, "Unable to evaluate tender eligibility.");
  }
}
