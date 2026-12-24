"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStateAction } from "next-safe-action/hooks";
import {
  BookOpenTextIcon,
  BoxesIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  ShieldCheckIcon,
  TagsIcon,
  UserRoundIcon,
} from "lucide-react";

import { Badge } from "@shop/ui/components/badge";
import { Separator } from "@shop/ui/components/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@shop/ui/components/sidebar";
import { TooltipProvider } from "@shop/ui/components/tooltip";

import { logoutAction } from "@/actions/auth";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboardIcon },
  { href: "/orders", label: "Orders", icon: ClipboardListIcon },
  { href: "/products", label: "Products", icon: BoxesIcon },
  { href: "/categories", label: "Categories", icon: TagsIcon },
  { href: "/schemas", label: "Catalog schemas", icon: BookOpenTextIcon },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  user,
  appName,
  children,
}: {
  user: { name: string | null; email: string };
  appName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { formAction: logoutFormAction } = useStateAction(logoutAction);
  const activeItem = navItems.find((item) =>
    isActivePath(pathname, item.href),
  );
  const sectionLabel =
    activeItem?.label ??
    (pathname.startsWith("/account") ? "Account" : "Workspace");

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen>
        <Sidebar collapsible="icon" className="border-r border-sidebar-border">
          <SidebarHeader className="px-3 py-4">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-lg px-1.5 py-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-[7px] bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
                {appName.slice(0, 1).toUpperCase()}
              </span>
              <span className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
                  {appName}
                </span>
                <span className="text-xs text-sidebar-foreground/55">
                  Operations
                </span>
              </span>
            </Link>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActivePath(pathname, item.href)}
                        tooltip={item.label}
                      >
                        <Link href={item.href}>
                          <item.icon />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-sidebar-border p-2">
            <div className="flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-1.5 group-data-[collapsible=icon]:justify-center">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">
                {(user.name || user.email).slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                <p className="truncate text-sm font-medium text-sidebar-foreground">
                  {user.name || "Administrator"}
                </p>
                <p className="truncate text-xs text-sidebar-foreground/55">
                  {user.email}
                </p>
              </div>
            </div>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith("/account")}
                  tooltip="Account"
                >
                  <Link href="/account">
                    <UserRoundIcon />
                    <span>Account</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <form action={logoutFormAction}>
                  <SidebarMenuButton type="submit" tooltip="Sign out">
                    <LogOutIcon />
                    <span>Sign out</span>
                  </SidebarMenuButton>
                </form>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="min-w-0 bg-transparent">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border/80 bg-background/85 px-4 backdrop-blur-md md:px-6">
            <SidebarTrigger aria-label="Toggle navigation" />
            <Separator orientation="vertical" className="h-4" />
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-muted-foreground sm:inline">
                {appName}
              </span>
              <span className="hidden text-muted-foreground/50 sm:inline">/</span>
              <span className="truncate font-medium text-foreground">
                {sectionLabel}
              </span>
            </div>
            <Badge
              variant="outline"
              className="ml-auto gap-1.5 border-border bg-card px-2 py-1 text-[11px] text-muted-foreground"
            >
              <ShieldCheckIcon className="size-3 text-primary" />
              Admin
            </Badge>
          </header>
          <main
            id="main"
            className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 md:px-8 md:py-8"
          >
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
