import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) return null;

  // Find user by Clerk ID
  const existingUser = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
  if (existingUser.length > 0) {
    return existingUser[0];
  }

  // If user signed up via Clerk but isn't in our DB yet, sync them
  const clerkUser = await currentUser();
  if (!clerkUser) return null; // Should not happen if auth() returned a userId

  const primaryEmail = clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress;
  if (!primaryEmail) return null;

  // Ensure no existing user with same email (if they migrated)
  const existingByEmail = await db.select().from(users).where(eq(users.email, primaryEmail)).limit(1);
  if (existingByEmail.length > 0) {
    // Link existing legacy user to new Clerk ID
    const [updatedUser] = await db
      .update(users)
      .set({ clerkId: userId })
      .where(eq(users.email, primaryEmail))
      .returning();
    return updatedUser;
  }

  // Set default trial ending 3 days from now
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 3);

  // Create new user in our DB
  const [newUser] = await db
    .insert(users)
    .values({
      clerkId: userId,
      email: primaryEmail,
      name: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() || primaryEmail.split("@")[0],
      subscriptionStatus: "trialing",
      trialEndsAt,
    })
    .onConflictDoNothing()
    .returning();

  if (!newUser) {
    const doubleCheck = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    return doubleCheck[0];
  }

  return newUser;
}
