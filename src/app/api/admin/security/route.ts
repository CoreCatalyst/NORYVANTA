import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSessionTokenHash, requireStaff } from "@/lib/auth";
import { getSmtpDiagnostics } from "@/lib/mailer";
import { getGoogleOAuthDiagnostics } from "@/lib/oauth";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

const SECURITY_ACTIONS = [
  "LOGIN_SUCCESS",
  "LOGIN_FAILED",
  "OAUTH_LOGIN_SUCCESS",
  "OAUTH_ACCOUNT_LINKED",
  "OAUTH_ACCOUNT_UNLINKED",
  "OTP_REQUESTED",
  "OTP_VERIFICATION_FAILED",
  "PASSWORD_CHANGED",
  "PASSWORD_RESET_COMPLETED",
  "ACCOUNT_RECOVERY_COMPLETED",
  "EMAIL_CHANGED",
  "TWO_FACTOR_UPDATED",
  "SESSION_REVOKED",
  "LOGOUT",
  "USER_ACCESS_UPDATED",
];

export async function GET() {
  const actor = await requireStaff();
  if (!actor) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const currentTokenHash = await getCurrentSessionTokenHash();
    const now = new Date();

    const [account, oauthAccounts, pendingEmailChange, sessions, loginEvents, securityLogs] =
      await Promise.all([
        prisma.user.findUnique({
          where: { id: actor.id },
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            role: true,
            hasLocalPassword: true,
            twoFactorEmailEnabled: true,
            passwordChangedAt: true,
            lastLoginAt: true,
            createdAt: true,
          },
        }),
        prisma.oAuthAccount.findMany({
          where: { userId: actor.id },
          select: {
            id: true,
            provider: true,
            providerEmail: true,
            providerEmailVerified: true,
            displayName: true,
            lastUsedAt: true,
            createdAt: true,
          },
        }),
        prisma.pendingEmailChange.findUnique({
          where: { userId: actor.id },
          select: {
            newEmail: true,
            newUsername: true,
            currentVerifiedAt: true,
            newVerifiedAt: true,
            expiresAt: true,
          },
        }),
        prisma.session.findMany({
          where: { userId: actor.id, expiresAt: { gt: now } },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            tokenHash: true,
            authMethod: true,
            ipAddress: true,
            userAgent: true,
            lastActiveAt: true,
            expiresAt: true,
            createdAt: true,
          },
        }),
        prisma.loginEvent.findMany({
          where: { userId: actor.id },
          orderBy: { createdAt: "desc" },
          take: 25,
          select: {
            id: true,
            method: true,
            success: true,
            reason: true,
            ipAddress: true,
            userAgent: true,
            createdAt: true,
          },
        }),
        prisma.auditLog.findMany({
          where: {
            actorId: actor.id,
            action: { in: SECURITY_ACTIONS },
          },
          orderBy: { createdAt: "desc" },
          take: 30,
          select: {
            id: true,
            action: true,
            entityType: true,
            ipAddress: true,
            createdAt: true,
          },
        }),
      ]);

    if (!account) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({
      account: {
        ...account,
        passwordChangedAt: account.passwordChangedAt?.toISOString() ?? null,
        lastLoginAt: account.lastLoginAt?.toISOString() ?? null,
        createdAt: account.createdAt.toISOString(),
      },
      oauthAccounts: oauthAccounts.map((o) => ({
        ...o,
        lastUsedAt: o.lastUsedAt?.toISOString() ?? null,
        createdAt: o.createdAt.toISOString(),
      })),
      pendingEmailChange:
        pendingEmailChange && pendingEmailChange.expiresAt > now
          ? {
              ...pendingEmailChange,
              currentVerifiedAt: pendingEmailChange.currentVerifiedAt?.toISOString() ?? null,
              newVerifiedAt: pendingEmailChange.newVerifiedAt?.toISOString() ?? null,
              expiresAt: pendingEmailChange.expiresAt.toISOString(),
            }
          : null,
      sessions: sessions.map((s) => ({
        id: s.id,
        isCurrent: Boolean(currentTokenHash && s.tokenHash === currentTokenHash),
        authMethod: s.authMethod,
        ipAddress: s.ipAddress,
        userAgent: s.userAgent,
        lastActiveAt: s.lastActiveAt.toISOString(),
        expiresAt: s.expiresAt.toISOString(),
        createdAt: s.createdAt.toISOString(),
      })),
      loginEvents: loginEvents.map((e) => ({
        ...e,
        createdAt: e.createdAt.toISOString(),
      })),
      securityLogs: securityLogs.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
      })),
      capabilities: {
        smtpConfigured: getSmtpDiagnostics().configured,
        smtpDiagnostics: getSmtpDiagnostics(),
        googleOAuthConfigured: getGoogleOAuthDiagnostics().configured,
        googleRedirectUri: getGoogleOAuthDiagnostics().redirectUri,
        googleOAuthDiagnostics: getGoogleOAuthDiagnostics(),
      },
    });
  } catch (err) {
    return handleApiError(err, "Unable to load security settings.");
  }
}
