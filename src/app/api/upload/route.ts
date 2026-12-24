import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import {
  ALLOWED_UPLOAD_TYPES,
  checkRateLimit,
  getClientIp,
  getUploadStorageDir,
  sanitizeOriginalFilename,
  validateFileMagicBytes,
  verifyCsrfOrigin,
} from "@/lib/security";
import { encryptVaultBuffer, scanBufferForMalware } from "@/lib/tender-engine";

const ALLOWED_CATEGORIES = new Set([
  "resume",
  "inquiry",
  "tender",
  "company_profile",
  "client_doc",
  "vault",
  "rfp",
]);

export async function POST(req: NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(`upload:${ip}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const categoryRaw = String(formData.get("category") || "inquiry");

    if (!ALLOWED_CATEGORIES.has(categoryRaw)) {
      return NextResponse.json({ error: "Invalid upload category." }, { status: 400 });
    }

    const user = await getCurrentUser();
    const requiresStaff = ["tender", "company_profile", "client_doc", "vault", "rfp"].includes(
      categoryRaw
    );
    if (requiresStaff && (!user || !isStaffRole(user.role))) {
      return NextResponse.json({ error: "Unauthorized upload category." }, { status: 403 });
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach a valid file." }, { status: 400 });
    }

    const rule = ALLOWED_UPLOAD_TYPES[file.type];
    if (!rule) {
      return NextResponse.json(
        { error: "Unsupported file format. Upload PDF, DOC, DOCX, PNG, JPG, or WEBP." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!rule.exts.includes(ext)) {
      return NextResponse.json(
        { error: "File extension does not match its declared MIME type." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > rule.maxBytes) {
      return NextResponse.json(
        { error: `File must be smaller than ${Math.round(rule.maxBytes / (1024 * 1024))} MB.` },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    if (!validateFileMagicBytes(rawBuffer, file.type)) {
      return NextResponse.json(
        { error: "File contents failed integrity validation." },
        { status: 400 }
      );
    }

    const scanResult = await scanBufferForMalware(rawBuffer);
    if (scanResult.status === "infected") {
      return NextResponse.json(
        { error: "File rejected by malware scanner." },
        { status: 400 }
      );
    }

    const storageDir = getUploadStorageDir();
    await fs.mkdir(storageDir, { recursive: true });

    const { buffer: finalBuffer, encrypted } =
      categoryRaw === "vault"
        ? encryptVaultBuffer(rawBuffer)
        : { buffer: rawBuffer, encrypted: false };

    const storageKey = `${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(storageDir, storageKey);
    if (!targetPath.startsWith(storageDir + path.sep)) {
      return NextResponse.json({ error: "Invalid storage path." }, { status: 400 });
    }

    await fs.writeFile(targetPath, finalBuffer);

    const record = await prisma.uploadedFile.create({
      data: {
        originalName: sanitizeOriginalFilename(file.name),
        storageKey,
        mimeType: file.type,
        sizeBytes: file.size,
        category: categoryRaw,
        isPublic: categoryRaw === "tender" || categoryRaw === "company_profile" || categoryRaw === "rfp",
        isEncrypted: encrypted,
        scanStatus: scanResult.status,
        uploadedById: user?.id ?? null,
      },
      select: {
        id: true,
        originalName: true,
        sizeBytes: true,
        mimeType: true,
        isEncrypted: true,
        scanStatus: true,
      },
    });

    return NextResponse.json({ file: record }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Upload unavailable right now. Ensure PostgreSQL is connected." },
      { status: 503 }
    );
  }
}
