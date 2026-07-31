import "server-only";
import { createNeonAuth } from "@neondatabase/auth/next/server";

// Neon Auth (Managed Better Auth) - provisioned from the Neon console's
// "Auth" tab. baseUrl/cookie secret point at Neon's hosted auth server;
// there is no separate database connection needed here, Neon runs it.
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL || "https://placeholder.neonauth.invalid/db/auth",
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET || "0".repeat(32),
  },
  // The default 'warn' level logs an expected "dynamic server usage" notice
  // for every authenticated page during static-generation probing - real
  // errors still throw, so this is just noise reduction.
  logLevel: "error",
});

/** Convenience wrapper around auth.getSession() for Server Components/route handlers. */
export async function getCurrentUser() {
  const { data } = await auth.getSession();
  return data?.user ?? null;
}
