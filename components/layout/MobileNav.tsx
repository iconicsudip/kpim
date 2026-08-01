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
import { SignOutButton } from "@clerk/nextjs";

export function MobileNav() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between border-b px-4 py-3 md:hidden">
      <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
        <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs">
          K
        </span>
        KPim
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
          <SignOutButton>
            <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10">
              <LogOut className="mr-2 size-4" />
              Sign Out
            </Button>
          </SignOutButton>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
