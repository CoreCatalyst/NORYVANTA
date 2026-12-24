import fs from "fs/promises";
import path from "path";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getUploadStorageDir } from "@/lib/security";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const file = await prisma.uploadedFile.findUnique({ where: { id } });
    if (!file) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }

    if (!file.isPublic) {
      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Authentication required." }, { status: 401 });
      }
      if (!isStaffRole(user.role)) {
        // Clients may only access documents attached to their own projects
        const allowed = await prisma.clientDocument.findFirst({
          where: { fileId: file.id, project: { clientId: user.id } },
        });
        if (!allowed) {
          return NextResponse.json({ error: "Forbidden." }, { status: 403 });
        }
      }
    }

    const storageDir = getUploadStorageDir();
    const targetPath = path.resolve(storageDir, file.storageKey);
    if (!targetPath.startsWith(storageDir + path.sep)) {
      return NextResponse.json({ error: "Invalid file reference." }, { status: 400 });
    }

    const bytes = await fs.readFile(targetPath);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `attachment; filename="${file.originalName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": file.isPublic ? "public, max-age=3600" : "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "File could not be retrieved." }, { status: 404 });
  }
}
