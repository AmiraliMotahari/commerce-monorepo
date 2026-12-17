"use client";

import { RequireAuth } from "@/components/require-auth";
import { Button } from "@shop/ui/components/button";
import { Separator } from "@shop/ui/components/separator";
import { useAuth } from "@/lib/auth";
import { LayoutDashboardIcon, PackageIcon, UserIcon, HeadphonesIcon, Undo2Icon, WalletIcon, MapPinIcon } from "lucide-react";
import Link from "next/link";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/dashboard/profile", label: "Profile", icon: UserIcon },
  { href: "/dashboard/addresses", label: "Addresses", icon: MapPinIcon },
  { href: "/dashboard/orders", label: "Orders", icon: PackageIcon },
  { href: "/dashboard/returns", label: "Returns", icon: Undo2Icon },
  { href: "/dashboard/refunds", label: "Refunds", icon: WalletIcon },
  { href: "/dashboard/support", label: "Support", icon: HeadphonesIcon },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { session, adapter, setSession } = useAuth();

  return (
    <RequireAuth>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 md:grid-cols-[200px_1fr]">
        <aside className="flex flex-col gap-1">
          <p className="px-3 py-2 text-sm font-semibold">{session?.user.name || session?.user.email}</p>
          <nav className="flex flex-col gap-1" aria-label="Account">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted">
                <item.icon className="size-4" /> {item.label}
              </Link>
            ))}
          </nav>
          <Separator className="my-2" />
          <Button
            variant="ghost"
            size="sm"
            className="justify-start"
            onClick={async () => { await adapter.logout(); setSession(null); }}
          >
            Log out
          </Button>
        </aside>
        <div>{children}</div>
      </div>
    </RequireAuth>
  );
}
