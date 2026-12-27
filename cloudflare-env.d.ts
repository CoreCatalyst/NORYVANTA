/**
 * Ambient Cloudflare Workers binding declarations for NORYVANTA.
 * Run `npm run cf:typegen` after provisioning bindings in wrangler.jsonc to regenerate
 * exact account-specific types.
 */
interface R2ObjectBodyLike {
  arrayBuffer(): Promise<ArrayBuffer>;
  httpMetadata?: { contentType?: string };
}

interface R2BucketLike {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array | string,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
  ): Promise<unknown>;
  get(key: string): Promise<R2ObjectBodyLike | null>;
  head(key: string): Promise<unknown | null>;
  delete(key: string): Promise<void>;
}

interface HyperdriveLike {
  connectionString: string;
}

interface CloudflareEnv {
  ASSETS?: { fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> };
  R2_PUBLIC_BUCKET?: R2BucketLike;
  R2_PRIVATE_BUCKET?: R2BucketLike;
  HYPERDRIVE?: HyperdriveLike;
  DATABASE_URL?: string;
  DIRECT_URL?: string;
  SESSION_SECRET?: string;
  VAULT_ENCRYPTION_KEY?: string;
  BREVO_API_KEY?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_SECURE?: string;
  SMTP_USER?: string;
  SMTP_PASSWORD?: string;
  SMTP_FROM?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GOOGLE_REDIRECT_URI?: string;
  R2_ACCOUNT_ID?: string;
  R2_ACCESS_KEY_ID?: string;
  R2_SECRET_ACCESS_KEY?: string;
  R2_BUCKET_NAME?: string;
  R2_PUBLIC_BUCKET_NAME?: string;
  R2_ENDPOINT?: string;
  R2_PUBLIC_DOMAIN?: string;
  NEXT_PUBLIC_SITE_URL?: string;
  NEXT_PUBLIC_SITE_NAME?: string;
}
