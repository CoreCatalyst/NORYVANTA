import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { supportTicketSchema } from "@/lib/validations";
import { verifyCsrfOrigin } from "@/lib/security";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const tickets = await prisma.supportTicket.findMany({
    where: { clientId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ tickets });
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const parsed = supportTicketSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid ticket fields." },
      { status: 400 }
    );
  }
  const ticket = await prisma.supportTicket.create({
    data: {
      clientId: user.id,
      subject: parsed.data.subject,
      message: parsed.data.message,
      priority: parsed.data.priority,
    },
  });
  return NextResponse.json({ ticket }, { status: 201 });
}
