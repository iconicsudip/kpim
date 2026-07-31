"use client";

import Link from "next/link";
import { usePathname, useRouter, useParams, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  LogOut,
  Zap,
  Upload,
  Share2,
  Database,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import type { SubscriptionStatus } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CsvUploadWizard } from "@/components/dashboard/CsvUploadWizard";
import { ShareDialog } from "@/components/dashboard/ShareDialog";
import { BillingModal } from "@/components/billing/BillingModal";

function daysLeft(trialEndsAt: Date | null) {
  if (!trialEndsAt) return null;
  return Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
}

export function AppSidebar({
  email,
  status,
  trialEndsAt,
  cancelAtPeriodEnd,
  currentPeriodEnd,
  aiSummaryCount,
  dashboards,
}: {
  email: string;
  status: SubscriptionStatus;
  trialEndsAt: Date | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: Date | null;
  aiSummaryCount: number;
  dashboards: {
    id: string;
    name: string;
    shareEnabled: boolean;
    shareToken: string | null;
  }[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  
  const dashboardId = (params?.dashboardId as string) || (dashboards[0]?.id ?? null);
  const activeTab = searchParams.get("tab") || "dashboard";
  const left = daysLeft(trialEndsAt);

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  const activeDashboard = dashboards.find((d) => d.id === dashboardId);
  const sidebarTitle = activeDashboard ? activeDashboard.name : "AI KPI Dashboard";

  // Global Navigation Items
  const navItems = [
    {
      label: "Dashboards",
      icon: LayoutDashboard,
      href: dashboardId ? `/dashboard/${dashboardId}?tab=dashboard` : "/dashboard",
      active: pathname.startsWith("/dashboard") && activeTab === "dashboard",
    },
    {
      label: "Billing & Plans",
      icon: CreditCard,
      badge: left !== null ? (
        <span className="ml-auto rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">{left}d</span>
      ) : (
        <span className="ml-auto rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">Active</span>
      ),
      href: null,
      active: false,
      isBilling: true,
    },
  ];

  return (
    <aside className="flex h-svh w-64 shrink-0 flex-col border-r border-border bg-sidebar max-md:hidden">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border/50">
        <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
          <Database className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight text-white">AI KPI Dashboard</p>
          <p className="truncate text-[11px] text-muted-foreground mt-0.5" title={email}>
            {sidebarTitle}
          </p>
        </div>
      </div>

      {/* Upload CSV button prominent at top */}
      <div className="px-4 pt-4 pb-2">
        <Dialog>
          <DialogTrigger
            render={
              <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-4.5 flex gap-2 justify-center rounded-lg shadow-sm shadow-indigo-500/20 cursor-pointer">
                <Upload className="size-4 text-white" />
                Upload CSV
              </Button>
            }
          />
          <DialogContent className="bg-card border-border max-w-xl sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-white">
                <Upload className="size-4.5 text-indigo-400" />
                Upload CSV Dataset
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs">
                Upload a spreadsheet (.csv) to build or refresh your dashboard.
              </DialogDescription>
            </DialogHeader>
            <CsvUploadWizard existingDashboardId={dashboardId || undefined} />
          </DialogContent>
        </Dialog>
      </div>

      <p className="px-5 pt-3 pb-1 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">MAIN NAVIGATION</p>
      
      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 px-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isDashboardItem = item.label === "Dashboards";

          const navLinkContent = (
            <>
              <Icon className={cn("size-4 shrink-0", item.active ? "text-indigo-400" : "text-muted-foreground")} />
              <span className="truncate">{item.label}</span>
              {item.badge}
            </>
          );

          const navItemClass = cn(
            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 w-full text-left",
            item.active
              ? "bg-indigo-500/10 text-white border border-indigo-500/20 shadow-sm"
              : "text-muted-foreground hover:bg-muted/40 hover:text-foreground border border-transparent"
          );

          return (
            <div key={item.label} className="space-y-0.5">
              {(item as { isBilling?: boolean }).isBilling ? (
                <BillingModal
                  trigger={
                    <button className={navItemClass}>
                      {navLinkContent}
                    </button>
                  }
                  status={status}
                  trialEndsAt={trialEndsAt}
                  cancelAtPeriodEnd={cancelAtPeriodEnd}
                  currentPeriodEnd={currentPeriodEnd}
                />
              ) : (
                <Link
                  href={item.href ?? "#"}
                  onClick={(e) => {
                    if (item.href?.startsWith("/dashboard")) {
                      e.preventDefault();
                      router.push(item.href);
                      router.refresh();
                    }
                  }}
                  className={navItemClass}
                >
                  {navLinkContent}
                </Link>
              )}
              
              {/* Nested Dashboards Tree */}
              {isDashboardItem && dashboards.length > 0 && (
                <div className="ml-5 mt-1 border-l border-border/50 pl-3 space-y-1">
                  {dashboards.map((d) => {
                    const active = d.id === dashboardId;
                    return (
                      <div
                        key={d.id}
                        className={cn(
                          "group/dash flex items-center justify-between rounded-md py-1 px-2 text-xs transition-colors",
                          active
                            ? "bg-indigo-500/10 text-white font-semibold border border-indigo-500/20"
                            : "text-muted-foreground hover:bg-muted/30 hover:text-foreground"
                        )}
                      >
                        <Link
                          href={`/dashboard/${d.id}?tab=${activeTab}`}
                          title={d.name}
                          onClick={(e) => {
                            e.preventDefault();
                            router.push(`/dashboard/${d.id}?tab=${activeTab}`);
                            router.refresh();
                          }}
                          className="flex min-w-0 flex-1 items-center gap-1.5 py-0.5"
                        >
                          <span className={cn("size-1.5 rounded-full shrink-0", active ? "bg-indigo-400" : "bg-muted-foreground/45")} />
                          <span className="truncate">{d.name}</span>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer / Account / Trial */}
      <div className="space-y-3 border-t border-border p-4">
        {status === "trialing" && (
          <div className="space-y-2 rounded-lg border border-indigo-950/40 bg-indigo-950/10 p-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-indigo-400">
                <Zap className="size-3.5 text-amber-500 fill-amber-500" />
                Free Trial
              </span>
              <span className="text-muted-foreground text-[10px]">{left !== null ? `${left} days` : "0 days"}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-indigo-950/60">
              <div
                className="h-full rounded-full bg-indigo-500"
                style={{ width: `${left !== null ? Math.min(100, Math.max(4, (left / 14) * 100)) : 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span>
                {aiSummaryCount} AI {aiSummaryCount === 1 ? "summary" : "summaries"} generated
              </span>
              <BillingModal
                trigger={
                  <button className="font-semibold text-indigo-400 hover:underline text-[10px] cursor-pointer">
                    Upgrade
                  </button>
                }
                status={status}
                trialEndsAt={trialEndsAt}
                cancelAtPeriodEnd={cancelAtPeriodEnd}
                currentPeriodEnd={currentPeriodEnd}
              />
            </div>
          </div>
        )}

        {/* Share View outline button Modal */}
        {activeDashboard && (
          <Dialog>
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  className="w-full justify-center gap-2 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/10 hover:text-white cursor-pointer"
                >
                  <Share2 className="size-4" />
                  Share View
                </Button>
              }
            />
            <DialogContent className="bg-card border-border max-w-md">
              <ShareDialog
                dashboardId={activeDashboard.id}
                shareEnabled={activeDashboard.shareEnabled}
                shareToken={activeDashboard.shareToken}
              />
            </DialogContent>
          </Dialog>
        )}

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
          onClick={handleSignOut}
        >
          <LogOut className="size-4 text-muted-foreground" />
          Log out
        </Button>
      </div>
    </aside>
  );
}
