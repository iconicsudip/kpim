import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";

// Next.js 16 renamed middleware.ts -> proxy.ts (same mechanism, Node runtime).
// The matcher below only covers routes that require a session - the landing
// page, /auth/*, /share/*, /api/auth/*, and /api/stripe/webhook are never
// touched by this file at all, so they stay public regardless of auth state.
const protectedRouteAuth = auth.middleware({ loginUrl: "/auth/sign-in" });

export default function proxy(request: NextRequest) {
  return protectedRouteAuth(request);
}

export const config = {
  matcher: ["/dashboard/:path*", "/billing", "/account"],
};
