import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token || token.length < 16) {
    return NextResponse.redirect(new URL("/?newsletter=invalid", req.url));
  }
  try {
    const sub = await prisma.newsletterSubscriber.findUnique({
      where: { verificationToken: token },
    });
    if (!sub) {
      return NextResponse.redirect(new URL("/?newsletter=invalid", req.url));
    }
    await prisma.newsletterSubscriber.update({
      where: { id: sub.id },
      data: { verified: true, verificationToken: null },
    });
    return NextResponse.redirect(new URL("/?newsletter=verified", req.url));
  } catch {
    return NextResponse.redirect(new URL("/?newsletter=error", req.url));
  }
}
