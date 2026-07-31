import { NextResponse } from "next/server";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { passwordResetTokens, users } from "@/lib/db/schema";
import { resetPasswordApiSchema } from "@/lib/validation/schemas";
import { hashResetToken } from "@/lib/auth/tokens";
import { hashPassword } from "@/lib/auth/password";
import { AppError, toErrorResponse } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    const body = resetPasswordApiSchema.parse(await request.json());
    const tokenHash = hashResetToken(body.token);

    const [resetToken] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);

    if (!resetToken) {
      throw new AppError("This reset link is invalid or has expired. Please request a new one.", 400);
    }

    const passwordHash = hashPassword(body.password);
    await db.update(users).set({ passwordHash }).where(eq(users.id, resetToken.userId));
    await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, resetToken.id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
