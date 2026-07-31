"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const CHECKOUT_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function loadCheckoutScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CHECKOUT_SCRIPT_SRC;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load the payment form. Check your connection and try again."));
    document.body.appendChild(script);
  });
}

export function UpgradeButton({ label = "Upgrade now" }: { label?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      await loadCheckoutScript();

      const createRes = await fetch("/api/razorpay/subscription", { method: "POST" });
      const createBody = await createRes.json();
      if (!createRes.ok) throw new Error(createBody.error ?? "Could not start checkout.");

      const razorpay = new window.Razorpay({
        key: createBody.keyId,
        subscription_id: createBody.subscriptionId,
        name: "KPI Dashboard",
        description: "Pro plan subscription",
        theme: { color: "#9085e9" },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_subscription_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyBody = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verifyBody.error ?? "Could not verify payment.");
            toast.success("You're now on the Pro plan");
            router.refresh();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Something went wrong verifying payment.");
          } finally {
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      razorpay.open();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleClick} disabled={loading}>
      {loading && <Loader2 className="size-4 animate-spin" />}
      {label}
    </Button>
  );
}
