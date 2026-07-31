import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth/jwt";
import { SESSION_COOKIE_NAME } from "@/lib/auth/jwt";

// Next.js 16 renamed middleware.ts -> proxy.ts (same mechanism, Node runtime).
// The matcher below only covers routes that require a session - the landing
// page, /auth/*, /share/*, /api/auth/*, and /api/razorpay/webhook are never
// touched by this file at all, so they stay public regardless of auth state.
// API routes are not in the matcher either - they independently re-check
// auth via getCurrentUser()/requireActiveSubscription(), per this fork's own
// warning that Proxy's matcher doesn't protect Server Actions and shouldn't
// be the only auth gate.
export default async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    const loginUrl = new URL("/auth/sign-in", request.url);
    loginUrl.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/billing", "/account"],
};
