"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, LayoutDashboard, CreditCard, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth/client";

export function MobileNav() {
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex items-center justify-between border-b px-4 py-3 md:hidden">
      <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
        <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs">
          K
        </span>
        KPI Dashboard
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon">
              <Menu className="size-5" />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            render={
              <Link href="/dashboard" className="flex items-center gap-2">
                <LayoutDashboard className="size-4" /> Dashboards
              </Link>
            }
          />
          <DropdownMenuItem
            render={
              <Link href="/billing" className="flex items-center gap-2">
                <CreditCard className="size-4" /> Billing
              </Link>
            }
          />
          <DropdownMenuItem
            render={
              <Link href="/account" className="flex items-center gap-2">
                <Settings className="size-4" /> Account
              </Link>
            }
          />
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSignOut}>
            <LogOut className="size-4" /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
