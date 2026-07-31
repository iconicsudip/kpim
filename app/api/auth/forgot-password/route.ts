import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { passwordResetTokens } from "@/lib/db/schema";
import { requestResetSchema } from "@/lib/validation/schemas";
import { generateResetToken, hashResetToken } from "@/lib/auth/tokens";
import { getUserByEmail } from "@/lib/users";
import { toErrorResponse } from "@/lib/errors";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request: Request) {
  try {
    const body = requestResetSchema.parse(await request.json());
    const user = await getUserByEmail(body.email);

    // Only issue a token if the account exists, but always return the same
    // response either way - the caller can't distinguish "sent" from
    // "no such account" (anti-enumeration).
    if (user) {
      const rawToken = generateResetToken();
      await db.insert(passwordResetTokens).values({
        userId: user.id,
        tokenHash: hashResetToken(rawToken),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetLink = `${appUrl}/auth/reset-password?token=${rawToken}`;
      // No email provider wired up yet - log the link so the flow is fully
      // testable now, swap for a real send later (see .env.local).
      console.log(`[forgot-password] Reset link for ${user.email}: ${resetLink}`);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
