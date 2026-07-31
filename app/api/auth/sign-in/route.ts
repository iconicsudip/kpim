import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation/schemas";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { getUserByEmail } from "@/lib/users";
import { AppError, toErrorResponse } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    const body = loginSchema.parse(await request.json());

    const user = await getUserByEmail(body.email);
    // Deliberately generic - never reveal whether the email exists.
    if (!user || !verifyPassword(body.password, user.passwordHash)) {
      throw new AppError("Incorrect email or password. Please try again.", 401);
    }

    await createSession(user.id);
    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
