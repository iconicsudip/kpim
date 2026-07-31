import "server-only";
import Razorpay from "razorpay";

let client: Razorpay | null = null;

// Lazy singleton, same pattern as lib/db/index.ts and lib/ai/getInsight.ts's
// getClient() - a missing key must not fail `next build`.
export function getRazorpay(): Razorpay {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay is not configured.");
  }
  if (!client) {
    client = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  }
  return client;
}
