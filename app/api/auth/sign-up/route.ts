import { NextResponse } from "next/server";
import { signupSchema } from "@/lib/validation/schemas";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { createUser, getUserByEmail } from "@/lib/users";
import { AppError, toErrorResponse } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    const body = signupSchema.parse(await request.json());

    const existing = await getUserByEmail(body.email);
    if (existing) throw new AppError("An account with this email already exists.", 409);

    const passwordHash = hashPassword(body.password);
    const user = await createUser({ email: body.email, name: body.name, passwordHash });
    await createSession(user.id);

    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    const { message, status } = toErrorResponse(error);
    return NextResponse.json({ error: message }, { status });
  }
}
