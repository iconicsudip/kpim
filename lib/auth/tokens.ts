import "server-only";
import { randomBytes, createHash } from "node:crypto";

export function generateResetToken(): string {
  return randomBytes(32).toString("base64url");
}

// The raw token is high-entropy (32 random bytes) and single-use with a
// short expiry, so a fast hash is fine here - unlike a password, it's not
// something an attacker can feasibly brute-force from the hash alone.
export function hashResetToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}
