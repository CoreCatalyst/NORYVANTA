import crypto from "crypto";
import { OAuthProvider } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/security";

const OAUTH_STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function getGoogleRedirectUri(reqOrigin?: string): string {
  const explicit = process.env.GOOGLE_REDIRECT_URI?.trim();
  if (explicit) return explicit;
  const base = process.env.NEXT_PUBLIC_SITE_URL?.trim() || reqOrigin || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/api/auth/oauth/google/callback`;
}

export const GOOGLE_OAUTH_SCOPES = ["openid", "email", "profile"] as const;
export const EXPECTED_LOCAL_REDIRECT_URI = "http://localhost:3000/api/auth/oauth/google/callback";
export const EXPECTED_PROD_REDIRECT_URI = "https://noryvantaglobal.com/api/auth/oauth/google/callback";

export interface GoogleOAuthDiagnostics {
  configured: boolean;
  redirectUri: string;
  expectedLocalRedirectUri: string;
  expectedProdRedirectUri: string;
  scopes: readonly string[];
  pkceMethod: "S256";
  autoEmailLinkEnabled: false;
  missing: string[];
}

export function getGoogleOAuthDiagnostics(reqOrigin?: string): GoogleOAuthDiagnostics {
  const missing: string[] = [];
  if (!process.env.GOOGLE_CLIENT_ID?.trim()) missing.push("GOOGLE_CLIENT_ID");
  if (!process.env.GOOGLE_CLIENT_SECRET?.trim()) missing.push("GOOGLE_CLIENT_SECRET");
  return {
    configured: missing.length === 0,
    redirectUri: getGoogleRedirectUri(reqOrigin),
    expectedLocalRedirectUri: EXPECTED_LOCAL_REDIRECT_URI,
    expectedProdRedirectUri: EXPECTED_PROD_REDIRECT_URI,
    scopes: GOOGLE_OAUTH_SCOPES,
    pkceMethod: "S256",
    autoEmailLinkEnabled: false,
    missing,
  };
}

export function sanitizeRedirectPath(input: string | null | undefined, fallback = "/admin"): string {
  if (!input || !input.startsWith("/") || input.startsWith("//") || input.includes("\\")) {
    return fallback;
  }
  return input;
}

export async function createGoogleAuthUrl(params: {
  intent: "login" | "link";
  userId?: string | null;
  redirectTo?: string;
  reqOrigin?: string;
}): Promise<string> {
  if (!isGoogleOAuthConfigured()) {
    throw new Error("Google OAuth is not configured.");
  }

  const rawState = crypto.randomBytes(32).toString("base64url");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  await prisma.oAuthState.create({
    data: {
      stateHash: hashToken(rawState),
      provider: OAuthProvider.GOOGLE,
      codeVerifier,
      intent: params.intent,
      userId: params.userId ?? null,
      redirectTo: sanitizeRedirectPath(params.redirectTo, "/admin"),
      expiresAt: new Date(Date.now() + OAUTH_STATE_TTL_MS),
    },
  });

  const redirectUri = getGoogleRedirectUri(params.reqOrigin);
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!.trim());
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", rawState);
  url.searchParams.set("code_challenge", codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export async function consumeOAuthState(rawState: string) {
  const now = new Date();
  const stateHash = hashToken(rawState);
  const row = await prisma.oAuthState.findUnique({ where: { stateHash } });
  if (!row || row.consumedAt || row.expiresAt <= now) {
    return null;
  }
  const updated = await prisma.oAuthState.updateMany({
    where: { id: row.id, consumedAt: null },
    data: { consumedAt: now },
  });
  if (updated.count === 0) return null;
  return row;
}

export interface VerifiedGoogleIdentity {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

export async function exchangeAndVerifyGoogleCode(params: {
  code: string;
  codeVerifier: string;
  reqOrigin?: string;
}): Promise<VerifiedGoogleIdentity> {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth credentials missing.");
  }

  const redirectUri = getGoogleRedirectUri(params.reqOrigin);
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({
      code: params.code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: params.codeVerifier,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error("Google token exchange failed.");
  }

  const tokenData = (await tokenRes.json()) as { id_token?: string };
  if (!tokenData.id_token) {
    throw new Error("Missing ID token in Google OAuth response.");
  }

  // Server-side ID token verification via Google tokeninfo endpoint.
  // Never store access_token or refresh_token.
  const verifyRes = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokenData.id_token)}`,
    { signal: AbortSignal.timeout(10000) }
  );
  if (!verifyRes.ok) {
    throw new Error("Google ID token verification failed.");
  }

  const claims = (await verifyRes.json()) as {
    sub?: string;
    email?: string;
    email_verified?: string | boolean;
    name?: string;
    aud?: string;
    iss?: string;
    exp?: string;
  };

  const validIss =
    claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
  const expSecs = Number(claims.exp || "0");
  const emailVerified = claims.email_verified === true || claims.email_verified === "true";

  if (!claims.sub || !claims.email || claims.aud !== clientId || !validIss) {
    throw new Error("Google ID token claims did not match expected audience/issuer.");
  }
  if (!Number.isFinite(expSecs) || expSecs * 1000 <= Date.now()) {
    throw new Error("Google ID token has expired.");
  }
  if (!emailVerified) {
    throw new Error("Google account email is not verified.");
  }

  return {
    sub: claims.sub,
    email: claims.email.trim().toLowerCase(),
    emailVerified,
    name: claims.name || claims.email,
  };
}
