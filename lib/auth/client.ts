"use client";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

export const authClient = {
  signUp: (input: { email: string; name: string; password: string }) =>
    postJson<{ user: { id: string; email: string; name: string } }>("/api/auth/sign-up", input),

  signIn: (input: { email: string; password: string }) =>
    postJson<{ user: { id: string; email: string; name: string } }>("/api/auth/sign-in", input),

  signOut: () => postJson<{ ok: true }>("/api/auth/sign-out", {}),

  requestPasswordReset: (input: { email: string }) =>
    postJson<{ ok: true }>("/api/auth/forgot-password", input),

  resetPassword: (input: { token: string; password: string }) =>
    postJson<{ ok: true }>("/api/auth/reset-password", input),
};
