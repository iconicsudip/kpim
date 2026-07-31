import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/server";
import { ensureUserProfile } from "@/lib/users";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { MobileNav } from "@/components/layout/MobileNav";
import { PaymentFailedBanner } from "@/components/billing/PaymentFailedBanner";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  // proxy.ts already redirects unauthenticated requests away from these
  // routes - this is a belt-and-suspenders check for direct RSC renders.
  if (!user) redirect("/auth/sign-in");

  const profile = await ensureUserProfile({ id: user.id, email: user.email });

  return (
    <div className="flex min-h-svh">
      <AppSidebar email={user.email} status={profile.subscriptionStatus} trialEndsAt={profile.trialEndsAt} />
      <div className="flex min-h-svh flex-1 flex-col">
        <MobileNav />
        {profile.subscriptionStatus === "past_due" && <PaymentFailedBanner />}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
