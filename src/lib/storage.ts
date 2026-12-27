import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import path from "path";
import { getUploadStorageDir } from "@/lib/security";

export type StorageVisibility = "public" | "private";
export type StorageBackend = "r2_binding" | "r2_s3" | "local_fs";

export interface PutObjectInput {
  visibility: StorageVisibility;
  key: string;
  body: Uint8Array;
  contentType: string;
  cacheControl?: string;
}

export interface StorageDiagnostics {
  backend: StorageBackend;
  publicBucketConfigured: boolean;
  privateBucketConfigured: boolean;
  publicDomain: string | null;
}

const STRICT_PRIVATE_CATEGORIES = new Set([
  "vault",
  "resume",
  "inquiry",
  "client_doc",
  "tender",
  "rfp",
]);

const EXPLICIT_PUBLIC_CATEGORIES = new Set([
  "company_profile",
  "public_tender_notice",
]);

/**
 * Defaults all document categories (including tender & rfp) to private.
 * Only explicitly public categories may enter the public R2 bucket.
 */
export function resolveVisibilityForCategory(category: string): StorageVisibility {
  if (STRICT_PRIVATE_CATEGORIES.has(category)) {
    return "private";
  }
  if (EXPLICIT_PUBLIC_CATEGORIES.has(category)) {
    return "public";
  }
  return "private";
}

export function sanitizeStorageKey(key: string): string {
  const cleaned = key.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("..") || /[\0\r\n]/.test(cleaned)) {
    throw new Error("Invalid storage object key.");
  }
  return cleaned;
}

function getCfEnv(): CloudflareEnv | null {
  try {
    const ctx = getCloudflareContext();
    return (ctx?.env as CloudflareEnv | undefined) ?? null;
  } catch {
    return null;
  }
}

function getR2BucketBinding(visibility: StorageVisibility): R2BucketLike | null {
  const env = getCfEnv();
  if (!env) return null;
  return visibility === "public" ? env.R2_PUBLIC_BUCKET ?? null : env.R2_PRIVATE_BUCKET ?? null;
}

function getS3Config() {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const endpoint =
    process.env.R2_ENDPOINT?.trim() ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : "");
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const privateBucket = process.env.R2_BUCKET_NAME?.trim() || "";
  const publicBucket = process.env.R2_PUBLIC_BUCKET_NAME?.trim() || "";

  if (!endpoint || !accessKeyId || !secretAccessKey) return null;
  if (!privateBucket && !publicBucket) return null;
  return { endpoint, accessKeyId, secretAccessKey, privateBucket, publicBucket };
}

function createS3Client(cfg: NonNullable<ReturnType<typeof getS3Config>>): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: cfg.endpoint,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
}

export function getPublicAssetUrl(storageKey: string): string | null {
  const domain = process.env.R2_PUBLIC_DOMAIN?.trim().replace(/\/+$/, "");
  if (!domain) return null;
  const safeKey = sanitizeStorageKey(storageKey);
  const categoryPrefix = safeKey.split("/")[0] || "";
  if (resolveVisibilityForCategory(categoryPrefix) !== "public") {
    return null;
  }
  return `${domain}/${safeKey}`;
}

export function getStorageDiagnostics(): StorageDiagnostics {
  const pubBinding = Boolean(getR2BucketBinding("public"));
  const privBinding = Boolean(getR2BucketBinding("private"));
  if (pubBinding || privBinding) {
    return {
      backend: "r2_binding",
      publicBucketConfigured: pubBinding,
      privateBucketConfigured: privBinding,
      publicDomain: process.env.R2_PUBLIC_DOMAIN?.trim() || null,
    };
  }
  const s3 = getS3Config();
  if (s3) {
    return {
      backend: "r2_s3",
      publicBucketConfigured: Boolean(s3.publicBucket),
      privateBucketConfigured: Boolean(s3.privateBucket),
      publicDomain: process.env.R2_PUBLIC_DOMAIN?.trim() || null,
    };
  }
  return {
    backend: "local_fs",
    publicBucketConfigured: false,
    privateBucketConfigured: false,
    publicDomain: null,
  };
}

export async function putStoredObject(input: PutObjectInput): Promise<{
  backend: StorageBackend;
  key: string;
}> {
  const key = sanitizeStorageKey(input.key);
  const binding = getR2BucketBinding(input.visibility);
  if (binding) {
    await binding.put(key, input.body, {
      httpMetadata: {
        contentType: input.contentType,
        cacheControl:
          input.cacheControl ??
          (input.visibility === "public" ? "public, max-age=3600" : "private, no-store"),
      },
    });
    return { backend: "r2_binding", key };
  }

  const s3 = getS3Config();
  if (s3) {
    const bucket = input.visibility === "public" ? s3.publicBucket : s3.privateBucket;
    if (!bucket) {
      throw new Error(`R2 ${input.visibility} bucket name is not configured.`);
    }
    const client = createS3Client(s3);
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: input.body,
        ContentType: input.contentType,
        CacheControl:
          input.cacheControl ??
          (input.visibility === "public" ? "public, max-age=3600" : "private, no-store"),
      })
    );
    return { backend: "r2_s3", key };
  }

  // Local Node.js filesystem fallback (development only; explicitly refused on Workers).
  if (getCfEnv()) {
    throw new Error("R2 storage binding is required in Cloudflare Workers; local filesystem fallback is disabled.");
  }
  const fs = await import("fs/promises");
  const baseDir = getUploadStorageDir();
  const targetDir = path.join(baseDir, input.visibility);
  const targetPath = path.resolve(targetDir, key);
  if (!targetPath.startsWith(targetDir + path.sep)) {
    throw new Error("Invalid local storage path.");
  }
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, input.body);
  return { backend: "local_fs", key };
}

export async function getStoredObject(
  visibility: StorageVisibility,
  rawKey: string
): Promise<Uint8Array | null> {
  const key = sanitizeStorageKey(rawKey);
  const binding = getR2BucketBinding(visibility);
  if (binding) {
    const obj = await binding.get(key);
    if (!obj) return null;
    return new Uint8Array(await obj.arrayBuffer());
  }

  const s3 = getS3Config();
  if (s3) {
    const bucket = visibility === "public" ? s3.publicBucket : s3.privateBucket;
    if (!bucket) return null;
    const client = createS3Client(s3);
    try {
      const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      if (!res.Body) return null;
      return new Uint8Array(await res.Body.transformToByteArray());
    } catch {
      return null;
    }
  }

  // Local Node.js fallback: check visibility subdir first, then legacy flat dir for backward compatibility.
  if (getCfEnv()) {
    return null;
  }
  const fs = await import("fs/promises");
  const baseDir = getUploadStorageDir();
  const candidates = [path.resolve(baseDir, visibility, key), path.resolve(baseDir, key)];
  for (const target of candidates) {
    if (!target.startsWith(baseDir + path.sep)) continue;
    try {
      const buf = await fs.readFile(target);
      return new Uint8Array(buf);
    } catch {
      // try next candidate
    }
  }
  return null;
}

export async function storedObjectExists(
  visibility: StorageVisibility,
  rawKey: string
): Promise<boolean> {
  const key = sanitizeStorageKey(rawKey);
  const binding = getR2BucketBinding(visibility);
  if (binding) {
    return Boolean(await binding.head(key));
  }

  const s3 = getS3Config();
  if (s3) {
    const bucket = visibility === "public" ? s3.publicBucket : s3.privateBucket;
    if (!bucket) return false;
    const client = createS3Client(s3);
    try {
      await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
      return true;
    } catch {
      return false;
    }
  }

  return (await getStoredObject(visibility, key)) !== null;
}

export async function deleteStoredObject(
  visibility: StorageVisibility,
  rawKey: string
): Promise<void> {
  const key = sanitizeStorageKey(rawKey);
  const binding = getR2BucketBinding(visibility);
  if (binding) {
    await binding.delete(key);
    return;
  }

  const s3 = getS3Config();
  if (s3) {
    const bucket = visibility === "public" ? s3.publicBucket : s3.privateBucket;
    if (!bucket) return;
    const client = createS3Client(s3);
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    return;
  }

  if (getCfEnv()) {
    throw new Error("R2 storage binding is required in Cloudflare Workers; local filesystem fallback is disabled.");
  }
  const fs = await import("fs/promises");
  const baseDir = getUploadStorageDir();
  for (const target of [path.resolve(baseDir, visibility, key), path.resolve(baseDir, key)]) {
    if (target.startsWith(baseDir + path.sep)) {
      await fs.unlink(target).catch(() => {});
    }
  }
}

/**
 * Generates a short-lived signed download URL when S3-compatible R2 API credentials are configured.
 * Returns null for Worker R2 bindings (where downloads stream through the authenticated route) or local dev.
 */
export async function createSignedPrivateDownloadUrl(
  rawKey: string,
  expiresInSeconds = 120
): Promise<string | null> {
  const s3 = getS3Config();
  if (!s3 || !s3.privateBucket) return null;
  const key = sanitizeStorageKey(rawKey);
  const safeTtl = Math.max(30, Math.min(900, Math.floor(expiresInSeconds)));
  const client = createS3Client(s3);
  return getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: s3.privateBucket, Key: key }),
    { expiresIn: safeTtl }
  );
}
