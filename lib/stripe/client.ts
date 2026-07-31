import "server-only";
import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

/** Lazily constructed so the app can build/boot before STRIPE_SECRET_KEY is configured. */
export function getStripe() {
  if (!stripeInstance) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not set. Add it to .env.local to enable billing.");
    }
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeInstance;
}
