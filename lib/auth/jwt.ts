import "server-only";
import { SignJWT, jwtVerify } from "jose";

const SESSION_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

// Lazily read (not a module-level constant) so a missing JWT_SECRET can't
// fail `next build`'s page-data-collection pass, matching lib/db/index.ts's
// and lib/ai/getInsight.ts's "don't throw at import time" pattern. This
// also runs inside proxy.ts, which is Node-runtime by default in this fork
// (see node_modules/next/dist/docs .../file-conventions/proxy.md) - `jose`
// works there too, unlike Node's own `crypto`/`jsonwebtoken`.
function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set.");
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(userId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_COOKIE_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub) return null;
    return { userId: payload.sub };
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_NAME = "session";
export { SESSION_COOKIE_MAX_AGE_SECONDS };
