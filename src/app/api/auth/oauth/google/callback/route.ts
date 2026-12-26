import { NextResponse, type NextRequest } from "next/server";
import { OAuthProvider, OtpPurpose } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  createPending2faCookie,
  createSession,
  getCurrentUser,
  isStaffRole,
  recordAuditLog,
  recordLoginEvent,
} from "@/lib/auth";
import {
  consumeOAuthState,
  exchangeAndVerifyGoogleCode,
  isGoogleOAuthConfigured,
  sanitizeRedirectPath,
} from "@/lib/oauth";
import { issueOtpChallenge } from "@/lib/otp";
import { getClientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || undefined;
  const origin = req.nextUrl.origin;

  const failRedirect = (code: string, target = "/admin/login") => {
    const dest = new URL(target, origin);
    dest.searchParams.set("oauthError", code);
    return NextResponse.redirect(dest);
  };

  if (!isGoogleOAuthConfigured()) {
    return failRedirect("google_not_configured");
  }

  const oauthErr = req.nextUrl.searchParams.get("error");
  if (oauthErr) {
    return failRedirect("oauth_cancelled");
  }

  const code = req.nextUrl.searchParams.get("code");
  const rawState = req.nextUrl.searchParams.get("state");
  if (!code || !rawState) {
    return failRedirect("invalid_oauth_callback");
  }

  try {
    const state = await consumeOAuthState(rawState);
    if (!state) {
      return failRedirect("invalid_or_expired_state");
    }

    const identity = await exchangeAndVerifyGoogleCode({
      code,
      codeVerifier: state.codeVerifier,
      reqOrigin: origin,
    });

    if (state.intent === "link") {
      const current = await getCurrentUser();
      if (!current || !state.userId || current.id !== state.userId) {
        return failRedirect("link_session_mismatch", "/admin");
      }

      const existingLink = await prisma.oAuthAccount.findUnique({
        where: {
          provider_providerAccountId: {
            provider: OAuthProvider.GOOGLE,
            providerAccountId: identity.sub,
          },
        },
      });
      if (existingLink && existingLink.userId !== current.id) {
        return failRedirect("google_already_linked_other", "/admin");
      }

      await prisma.oAuthAccount.upsert({
        where: {
          userId_provider: {
            userId: current.id,
            provider: OAuthProvider.GOOGLE,
          },
        },
        update: {
          providerAccountId: identity.sub,
          providerEmail: identity.email,
          providerEmailVerified: identity.emailVerified,
          displayName: identity.name,
        },
        create: {
          userId: current.id,
          provider: OAuthProvider.GOOGLE,
          providerAccountId: identity.sub,
          providerEmail: identity.email,
          providerEmailVerified: identity.emailVerified,
          displayName: identity.name,
        },
      });

      await recordAuditLog({
        actorId: current.id,
        actorEmail: current.email,
        action: "OAUTH_ACCOUNT_LINKED",
        entityType: "OAuthAccount",
        details: { provider: "GOOGLE", providerEmail: identity.email },
        ipAddress: ip,
      });

      const dest = new URL(sanitizeRedirectPath(state.redirectTo, "/admin"), origin);
      dest.searchParams.set("oauthSuccess", "google_linked");
      return NextResponse.redirect(dest);
    }

    // intent === "login": NEVER auto-link by email! Require pre-existing verified OAuthAccount link.
    const linked = await prisma.oAuthAccount.findUnique({
      where: {
        provider_providerAccountId: {
          provider: OAuthProvider.GOOGLE,
          providerAccountId: identity.sub,
        },
      },
      include: { user: true },
    });

    if (!linked || !linked.user.isActive || !isStaffRole(linked.user.role)) {
      await recordLoginEvent({
        userId: linked?.user.id ?? null,
        email: identity.email,
        method: "google_oauth",
        success: false,
        reason: !linked ? "OAUTH_NOT_LINKED" : "NOT_AUTHORIZED",
        ipAddress: ip,
        userAgent: ua,
      });
      return failRedirect(!linked ? "google_not_linked" : "not_authorized");
    }

    await prisma.oAuthAccount.update({
      where: { id: linked.id },
      data: { lastUsedAt: new Date() },
    });

    if (linked.user.twoFactorEmailEnabled) {
      const otpRes = await issueOtpChallenge({
        userId: linked.user.id,
        targetEmail: linked.user.email,
        purpose: OtpPurpose.ADMIN_LOGIN_2FA,
        ip,
      });
      if (!otpRes.sent) {
        return failRedirect("otp_delivery_unavailable");
      }
      await createPending2faCookie({
        userId: linked.user.id,
        email: linked.user.email,
        method: "google_oauth",
        redirectTo: sanitizeRedirectPath(state.redirectTo, "/admin"),
      });
      const dest = new URL("/admin/login", origin);
      dest.searchParams.set("step", "2fa");
      return NextResponse.redirect(dest);
    }

    await createSession({
      userId: linked.user.id,
      ipAddress: ip,
      userAgent: ua,
      authMethod: "google_oauth",
    });

    await recordLoginEvent({
      userId: linked.user.id,
      email: linked.user.email,
      method: "google_oauth",
      success: true,
      ipAddress: ip,
      userAgent: ua,
    });
    await recordAuditLog({
      actorId: linked.user.id,
      actorEmail: linked.user.email,
      action: "OAUTH_LOGIN_SUCCESS",
      entityType: "User",
      entityId: linked.user.id,
      details: { provider: "GOOGLE" },
      ipAddress: ip,
    });

    return NextResponse.redirect(new URL(sanitizeRedirectPath(state.redirectTo, "/admin"), origin));
  } catch {
    return failRedirect("oauth_callback_failed");
  }
}
