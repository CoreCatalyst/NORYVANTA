import crypto from "crypto";
import path from "path";
import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";

/**
 * BEST-EFFORT IN-MEMORY SLIDING-WINDOW RATE LIMITER (single Node process / single Worker isolate).
 *
 * LIMITATION ON CLOUDFLARE WORKERS:
 * - State resets on isolate cold starts and is NOT shared across isolates or edge POPs.
 * - Do NOT treat this as standalone production abuse protection for auth, OTP, or uploads.
 * - Production must layer Cloudflare WAF Rate Limiting rules (edge) and/or Durable Objects
 *   (strict atomic per-account / per-purpose counters). See SECURITY.md.
 */
interface RateBucket {
  timestamps: number[];
}
const globalForRate = globalThis as unknown as {
  __noryvantaRateBuckets?: Map<string, RateBucket>;
};
const rateBuckets = globalForRate.__noryvantaRateBuckets ?? new Map<string, RateBucket>();
globalForRate.__noryvantaRateBuckets = rateBuckets;

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const bucket = rateBuckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= limit) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(key, bucket);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  rateBuckets.set(key, bucket);

  // Periodic cleanup to avoid unbounded memory growth
  if (rateBuckets.size > 5000) {
    for (const [k, v] of rateBuckets.entries()) {
      const fresh = v.timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, { timestamps: fresh });
    }
  }

  return { allowed: true, remaining: limit - bucket.timestamps.length, retryAfterSeconds: 0 };
}

export function getClientIp(req: Request | NextRequest): string {
  // Prefer Cloudflare's authoritative edge header when running behind Cloudflare / Workers.
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export function hashIp(ip: string): string {
  const salt = process.env.SESSION_SECRET;
  if (!salt && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production.");
  }
  return crypto
    .createHash("sha256")
    .update(`${salt || "noryvanta-dev-salt"}:${ip}`)
    .digest("hex")
    .slice(0, 16);
}

export function verifyCsrfOrigin(req: Request | NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return true;

  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite === "cross-site") return false;

  const host = req.headers.get("host");
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  let configuredHost = "";
  if (configured) {
    try {
      configuredHost = new URL(configured).host;
    } catch {
      configuredHost = "";
    }
  }

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      return Boolean((host && originHost === host) || (configuredHost && originHost === configuredHost));
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      const refHost = new URL(referer).host;
      return Boolean((host && refHost === host) || (configuredHost && refHost === configuredHost));
    } catch {
      return false;
    }
  }

  return true;
}

export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashToken(token: string): string {
  const secret = process.env.SESSION_SECRET;
  if ((!secret || secret.length < 16) && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET (min 16 chars, recommended 32+ bytes hex) must be configured in production.");
  }
  return crypto
    .createHmac("sha256", secret || "dev-only-change-in-production-noryvanta")
    .update(token)
    .digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export const ALLOWED_UPLOAD_TYPES: Record<string, { exts: string[]; maxBytes: number }> = {
  "application/pdf": { exts: [".pdf"], maxBytes: 10 * 1024 * 1024 },
  "application/msword": { exts: [".doc"], maxBytes: 8 * 1024 * 1024 },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    exts: [".docx"],
    maxBytes: 8 * 1024 * 1024,
  },
  "image/png": { exts: [".png"], maxBytes: 5 * 1024 * 1024 },
  "image/jpeg": { exts: [".jpg", ".jpeg"], maxBytes: 5 * 1024 * 1024 },
  "image/webp": { exts: [".webp"], maxBytes: 5 * 1024 * 1024 },
};

export function validateFileMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "image/png") {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    // ZIP header PK\x03\x04
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  }
  if (mimeType === "application/msword") {
    // OLE2 header D0 CF 11 E0
    return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
  }
  return false;
}

export function sanitizeOriginalFilename(name: string): string {
  const base = path.basename(name);
  return base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "document";
}

export function getUploadStorageDir(): string {
  const configured = process.env.UPLOAD_STORAGE_DIR;
  if (configured && path.isAbsolute(configured)) {
    return path.normalize(configured);
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "uploads");
}
