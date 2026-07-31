import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, SESSION_COOKIE_MAX_AGE_SECONDS, signSessionToken, verifySessionToken } from "./jwt";
import { getUserById } from "@/lib/users";

// Only callable from a Route Handler (cookies().set/delete is rejected
// during Server Component render in this fork - see next/headers `cookies`
// docs: "You can only... call these methods in a Server Action or Route
// Handler").
export async function createSession(userId: string): Promise<void> {
  const token = await signSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_COOKIE_MAX_AGE_SECONDS,
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

// Usable in Server Components, Route Handlers, everywhere - read-only.
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session) return null;
  return getUserById(session.userId);
}
