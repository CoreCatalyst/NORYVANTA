import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, recordAuditLog } from "@/lib/auth";
import { articleSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { handleApiError, parseJsonBody } from "@/lib/api-error";

export async function GET() {
  const staff = await requirePermission("manage_content");
  if (!staff) return NextResponse.json({ error: "Content permission required." }, { status: 403 });
  try {
    const articles = await prisma.article.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ articles });
  } catch (err) {
    return handleApiError(err, "Unable to load articles.");
  }
}

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const staff = await requirePermission("manage_content");
  if (!staff) return NextResponse.json({ error: "Content permission required." }, { status: 403 });

  try {
    const parsed = articleSchema.safeParse(await parseJsonBody(req));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid article fields." },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const slug = `${slugify(d.title)}-${Date.now().toString(36).slice(-4)}`;
    const created = await prisma.article.create({
      data: {
        ...d,
        slug,
        authorId: staff.id,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
        publishedAt: d.status === "PUBLISHED" ? new Date() : null,
      },
    });
    await recordAuditLog({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "ARTICLE_CREATED",
      entityType: "Article",
      entityId: created.id,
      details: { title: created.title, status: created.status },
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ article: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "Unable to create article.");
  }
}
