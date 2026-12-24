import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requirePermission } from "@/lib/auth";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

const profileSchema = z.object({
  isIncorporated: z.boolean().default(false),
  incorporationDate: z.string().trim().max(40).optional().or(z.literal("")),
  companyAgeYears: z.coerce.number().int().min(0).max(200).nullable().optional(),
  annualTurnoverInr: z.coerce.number().min(0).nullable().optional(),
  netWorthInr: z.coerce.number().nullable().optional(),
  yearsExperience: z.coerce.number().int().min(0).max(100).nullable().optional(),
  similarWorksCount: z.coerce.number().int().min(0).max(500).nullable().optional(),
  hasGst: z.boolean().default(true),
  hasPan: z.boolean().default(false),
  hasUdyam: z.boolean().default(false),
  hasDpiit: z.boolean().default(false),
  certifications: z.array(z.string().trim().min(1).max(80)).default([]),
  operatingStates: z.array(z.string().trim().min(1).max(60)).default([]),
  profileVerified: z.boolean().default(false),
  verificationNotes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export async function GET() {
  const user = await requirePermission("check_eligibility");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const profile = await prisma.companyEligibilityProfile.findUnique({ where: { id: "default" } });
  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await requirePermission("manage_tenders");
  if (!user) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const parsed = profileSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile data." },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const profile = await prisma.companyEligibilityProfile.upsert({
    where: { id: "default" },
    update: {
      isIncorporated: d.isIncorporated,
      incorporationDate: d.incorporationDate || null,
      companyAgeYears: d.companyAgeYears ?? null,
      annualTurnoverInr: d.annualTurnoverInr ?? null,
      netWorthInr: d.netWorthInr ?? null,
      yearsExperience: d.yearsExperience ?? null,
      similarWorksCount: d.similarWorksCount ?? null,
      hasGst: d.hasGst,
      hasPan: d.hasPan,
      hasUdyam: d.hasUdyam,
      hasDpiit: d.hasDpiit,
      certifications: d.certifications,
      operatingStates: d.operatingStates,
      profileVerified: d.profileVerified,
      verificationNotes: d.verificationNotes || null,
    },
    create: {
      id: "default",
      isIncorporated: d.isIncorporated,
      incorporationDate: d.incorporationDate || null,
      companyAgeYears: d.companyAgeYears ?? null,
      annualTurnoverInr: d.annualTurnoverInr ?? null,
      netWorthInr: d.netWorthInr ?? null,
      yearsExperience: d.yearsExperience ?? null,
      similarWorksCount: d.similarWorksCount ?? null,
      hasGst: d.hasGst,
      hasPan: d.hasPan,
      hasUdyam: d.hasUdyam,
      hasDpiit: d.hasDpiit,
      certifications: d.certifications,
      operatingStates: d.operatingStates,
      profileVerified: d.profileVerified,
      verificationNotes: d.verificationNotes || null,
    },
  });

  await recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    action: "ELIGIBILITY_PROFILE_UPDATED",
    entityType: "CompanyEligibilityProfile",
    entityId: "default",
    details: { profileVerified: profile.profileVerified },
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ profile });
}
