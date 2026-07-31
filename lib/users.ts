import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

const TRIAL_DAYS = 14;

/**
 * Neon Auth (Managed Better Auth) owns identity in its own `neon_auth`
 * schema - our `users` table only holds billing fields, and there's no
 * signup webhook wiring it up automatically, so we lazily provision a row
 * (with a fresh 14-day trial) the first time we see a given auth user id.
 */
export async function ensureUserProfile(user: { id: string; email: string }) {
  const [existing] = await db.select().from(users).where(eq(users.id, user.id));
  if (existing) return existing;

  const trialEndsAt = new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
  const [created] = await db
    .insert(users)
    .values({ id: user.id, email: user.email, trialEndsAt })
    .onConflictDoNothing({ target: users.id })
    .returning();
  if (created) return created;

  // Lost a create race against a concurrent request - the row exists now.
  const [row] = await db.select().from(users).where(eq(users.id, user.id));
  return row!;
}
