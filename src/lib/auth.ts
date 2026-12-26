import crypto from "crypto";
import { cookies } from "next/headers";
import type { UserRole, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateSecureToken, hashToken } from "@/lib/security";
import {
  hasPermission,
  isManagementOrAdminRole,
  isStaffUserRole,
  type AppPermission,
} from "@/lib/permissions";

export const SESSION_COOKIE_NAME = "noryvanta_session";
export const PENDING_2FA_COOKIE_NAME = "noryvanta_2fa_pending";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const PENDING_2FA_DURATION_MS = 1000 * 60 * 5; // 5 minutes

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  companyName: string | null;
}

export async function createSession(params: {
  userId: string;
  ipAddress?: string;
  userAgent?: string;
  authMethod?: string;
}): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSecureToken(32);
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await prisma.session.create({
    data: {
      tokenHash,
      userId: params.userId,
      authMethod: params.authMethod ?? "password",
      ipAddress: params.ipAddress,
      userAgent: params.userAgent?.slice(0, 250),
      expiresAt,
    },
  });

  await prisma.user.update({
    where: { id: params.userId },
    data: { lastLoginAt: new Date() },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return { token, expiresAt };
}

export async function getCurrentSessionTokenHash(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return raw ? hashToken(raw) : null;
}

function get2faSigningKey(): string {
  const secret = process.env.SESSION_SECRET;
  if ((!secret || secret.length < 16) && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be configured in production.");
  }
  return secret || "dev-only-change-in-production-noryvanta";
}

export interface Pending2faPayload {
  userId: string;
  email: string;
  method: "password" | "google_oauth";
  redirectTo: string;
  exp: number;
}

export async function createPending2faCookie(payload: Omit<Pending2faPayload, "exp">): Promise<void> {
  const data: Pending2faPayload = { ...payload, exp: Date.now() + PENDING_2FA_DURATION_MS };
  const encoded = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", get2faSigningKey()).update(encoded).digest("base64url");
  const cookieStore = await cookies();
  cookieStore.set(PENDING_2FA_COOKIE_NAME, `${encoded}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 300,
  });
}

export async function readPending2faCookie(): Promise<Pending2faPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(PENDING_2FA_COOKIE_NAME)?.value;
  if (!raw || !raw.includes(".")) return null;
  const [encoded, sig] = raw.split(".");
  if (!encoded || !sig) return null;
  const expected = crypto
    .createHmac("sha256", get2faSigningKey())
    .update(encoded)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Pending2faPayload;
    if (!parsed.userId || !parsed.email || parsed.exp <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function clearPending2faCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(PENDING_2FA_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function recordLoginEvent(params: {
  userId?: string | null;
  email: string;
  method: "password" | "google_oauth" | "otp_2fa";
  success: boolean;
  reason?: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<void> {
  try {
    await prisma.loginEvent.create({
      data: {
        userId: params.userId ?? null,
        email: params.email.trim().toLowerCase(),
        method: params.method,
        success: params.success,
        reason: params.reason,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent?.slice(0, 250),
      },
    });
  } catch {
    // Non-blocking fallback
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (raw) {
    try {
      await prisma.session.deleteMany({
        where: { tokenHash: hashToken(raw) },
      });
    } catch {
      // Ignore if DB unreachable during logout
    }
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!raw) return null;

    const session = await prisma.session.findUnique({
      where: { tokenHash: hashToken(raw) },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            companyName: true,
            isActive: true,
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      }
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
      companyName: session.user.companyName,
    };
  } catch {
    return null;
  }
}

export function isStaffRole(role: UserRole): boolean {
  return isStaffUserRole(role);
}

export function isAdminRole(role: UserRole): boolean {
  return isManagementOrAdminRole(role);
}

export async function requireStaff(): Promise<AuthUser | null> {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) return null;
  return user;
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) return null;
  return user;
}

export async function requirePermission(permission: AppPermission): Promise<AuthUser | null> {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, permission)) return null;
  return user;
}

export async function recordAuditLog(params: {
  actorId?: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Prisma.InputJsonValue;
  ipAddress?: string;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        actorEmail: params.actorEmail,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        details: params.details,
        ipAddress: params.ipAddress,
      },
    });
  } catch {
    // Non-blocking audit log fallback
  }
}
