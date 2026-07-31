import Link from "next/link";
import { TriangleAlert } from "lucide-react";

export function PaymentFailedBanner() {
  return (
    <div className="flex items-center justify-center gap-3 border-b bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
      <TriangleAlert className="size-4 shrink-0" />
      <span>
        Your last payment failed. Update your payment method to avoid losing access when your current period ends.
      </span>
      <Link href="/billing" className="shrink-0 font-medium underline underline-offset-4">
        Fix billing
      </Link>
    </div>
  );
}
