import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isStaffRole, recordAuditLog } from "@/lib/auth";
import {
  ALLOWED_UPLOAD_TYPES,
  checkRateLimit,
  getClientIp,
  sanitizeOriginalFilename,
  validateFileMagicBytes,
  verifyCsrfOrigin,
} from "@/lib/security";
import {
  encryptVaultBuffer,
  scanBufferForMalware,
  VaultEncryptionKeyError,
} from "@/lib/tender-engine";
import {
  getPublicAssetUrl,
  putStoredObject,
  resolveVisibilityForCategory,
} from "@/lib/storage";

const ALLOWED_CATEGORIES = new Set([
  "resume",
  "inquiry",
  "tender",
  "public_tender_notice",
  "company_profile",
  "client_doc",
  "vault",
  "rfp",
]);

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  return idx >= 0 ? filename.slice(idx).toLowerCase() : "";
}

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
    const requiresStaff = [
      "tender",
      "public_tender_notice",
      "company_profile",
      "client_doc",
      "vault",
      "rfp",
    ].includes(categoryRaw);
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

    const ext = getExtension(file.name);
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

    const visibility = resolveVisibilityForCategory(categoryRaw);
    const isPublic = visibility === "public";

    const { buffer: finalBuffer, encrypted } =
      categoryRaw === "vault"
        ? encryptVaultBuffer(rawBuffer)
        : { buffer: rawBuffer, encrypted: false };

    const storageKey = `${categoryRaw}/${crypto.randomUUID()}${ext}`;
    const stored = await putStoredObject({
      visibility,
      key: storageKey,
      body: new Uint8Array(finalBuffer),
      contentType: file.type,
    });

    const record = await prisma.uploadedFile.create({
      data: {
        originalName: sanitizeOriginalFilename(file.name),
        storageKey: stored.key,
        mimeType: file.type,
        sizeBytes: file.size,
        category: categoryRaw,
        isPublic,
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
        isPublic: true,
      },
    });

    await recordAuditLog({
      actorId: user?.id ?? null,
      actorEmail: user?.email ?? "anonymous@upload",
      action: "FILE_UPLOADED",
      entityType: "UploadedFile",
      entityId: record.id,
      details: {
        category: categoryRaw,
        visibility,
        backend: stored.backend,
        encrypted,
        scanStatus: scanResult.status,
      },
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        file: {
          ...record,
          ...(isPublic && getPublicAssetUrl(stored.key)
            ? { publicUrl: getPublicAssetUrl(stored.key) }
            : {}),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof VaultEncryptionKeyError) {
      console.error("[upload] Vault encryption unavailable:", err.code);
      return NextResponse.json(
        { error: "Confidential vault encryption is unavailable. Please contact an administrator." },
        { status: 503 }
      );
    }
    console.error("[upload] Upload error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Upload unavailable right now. Ensure storage and database are configured." },
      { status: 503 }
    );
  }
}
