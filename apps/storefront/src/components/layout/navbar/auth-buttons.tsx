"use client";

import { Button } from "@shop/ui/components/button";
import { useAuth } from "@/lib/auth";
import { LayoutDashboardIcon, LogOutIcon, User2Icon } from "lucide-react";
import Link from "next/link";

export function AuthButtons() {
  const { session, ready, adapter, setSession } = useAuth();

  if (!ready) return <div className="h-9 w-9" aria-hidden="true" />;

  if (session) {
    return (
      <div className="flex items-center gap-1">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard" aria-label="Dashboard">
            <LayoutDashboardIcon data-icon="inline-start" />
            <span className="hidden lg:inline">Dashboard</span>
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Log out"
          onClick={async () => {
            await adapter.logout();
            setSession(null);
          }}
        >
          <LogOutIcon data-icon="inline-start" />
          <span className="hidden lg:inline">Log out</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Button asChild variant="ghost" className="size-11">
        <Link href="/auth/login" aria-label="Log in">
          <User2Icon data-icon="inline-start" className="size-4" />
        </Link>
      </Button>
    </div>
  );
}
