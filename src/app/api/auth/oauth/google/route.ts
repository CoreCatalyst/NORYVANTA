import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { createGoogleAuthUrl, isGoogleOAuthConfigured, sanitizeRedirectPath } from "@/lib/oauth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const intentParam = req.nextUrl.searchParams.get("intent");
  const intent: "login" | "link" = intentParam === "link" ? "link" : "login";
  const redirectTo = sanitizeRedirectPath(
    req.nextUrl.searchParams.get("redirect"),
    intent === "link" ? "/admin" : "/admin"
  );

  if (!isGoogleOAuthConfigured()) {
    const dest = new URL(intent === "link" ? "/admin" : "/admin/login", req.nextUrl.origin);
    dest.searchParams.set("oauthError", "google_not_configured");
    return NextResponse.redirect(dest);
  }

  let userId: string | null = null;
  if (intent === "link") {
    const user = await getCurrentUser();
    if (!user || !isStaffRole(user.role)) {
      return NextResponse.redirect(new URL("/admin/login", req.nextUrl.origin));
    }
    userId = user.id;
  }

  try {
    const authUrl = await createGoogleAuthUrl({
      intent,
      userId,
      redirectTo,
      reqOrigin: req.nextUrl.origin,
    });
    return NextResponse.redirect(authUrl);
  } catch {
    const dest = new URL("/admin/login", req.nextUrl.origin);
    dest.searchParams.set("oauthError", "google_init_failed");
    return NextResponse.redirect(dest);
  }
}
