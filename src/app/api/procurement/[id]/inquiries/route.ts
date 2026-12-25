import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

const schema = z.object({
  companyName: z.string().trim().min(2).max(140),
  contactName: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().max(24).optional().or(z.literal("")),
  gstin: z.string().trim().max(24).optional().or(z.literal("")),
  proposalMsg: z.string().trim().min(15).max(3000),
  website: z.string().max(0).optional(), // honeypot
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`rfp-inq:${ip}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many submissions." }, { status: 429 });
  }

  try {
    const { id } = await context.params;
    const parsed = schema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please review highlighted fields." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const notice = await prisma.procurementNotice.findFirst({
      where: { id, isPublished: true, status: "OPEN" },
    });
    if (!notice) {
      return NextResponse.json(
        { error: "Procurement notice is not accepting responses." },
        { status: 404 }
      );
    }
    const created = await prisma.vendorInquiry.create({
      data: {
        noticeId: notice.id,
        companyName: d.companyName,
        contactName: d.contactName,
        email: d.email.toLowerCase(),
        phone: d.phone || null,
        gstin: d.gstin || null,
        proposalMsg: d.proposalMsg,
      },
      select: { id: true, status: true },
    });
    return NextResponse.json(
      { inquiry: created, message: "Vendor response submitted." },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err, "Unable to submit vendor inquiry.");
  }
}
