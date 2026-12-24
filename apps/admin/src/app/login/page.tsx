import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  BoxesIcon,
  ClipboardListIcon,
  ShieldCheckIcon,
} from "lucide-react";

import { LoginForm } from "@/components/login-form";
import { getAppName } from "@/lib/branding";
import { safeNextPath } from "@/lib/auth/redirect";
import { readAdminSession } from "@/lib/auth/session";
import { searchParamValue } from "@/lib/search-params";

async function LoginGate({
  nextPath,
  expired,
}: {
  nextPath: string;
  expired: boolean;
}) {
  const session = await readAdminSession();
  if (session && !expired) redirect(nextPath);

  const appName = getAppName();

  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <section className="relative hidden overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(circle at 18% 16%, color-mix(in oklch, var(--sidebar-primary) 22%, transparent), transparent 38%), radial-gradient(circle at 82% 78%, color-mix(in oklch, oklch(0.6 0.18 255) 28%, transparent), transparent 42%)",
          }}
        />
        <div className="relative flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
            {appName.slice(0, 1).toUpperCase()}
          </span>
          <span className="text-sm font-semibold tracking-tight">
            {appName}
          </span>
        </div>

        <div className="relative max-w-md space-y-5">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-sidebar-primary">
            Operations console
          </p>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-balance">
            Keep the catalog, orders, and schema changes moving.
          </h1>
          <p className="max-w-sm text-sm leading-6 text-sidebar-foreground/65">
            A focused workspace for the day-to-day work behind the storefront.
          </p>
        </div>

        <div className="relative flex items-center gap-5 text-xs text-sidebar-foreground/55">
          <span className="inline-flex items-center gap-1.5">
            <ClipboardListIcon className="size-3.5" />
            Orders
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BoxesIcon className="size-3.5" />
            Catalog
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheckIcon className="size-3.5" />
            Admin only
          </span>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              {appName.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-semibold tracking-tight">{appName}</span>
          </div>

          <div className="mb-7 space-y-2">
            <h2 className="text-2xl font-semibold tracking-[-0.03em]">
              Admin sign in
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Use your {appName} credentials to continue.
            </p>
          </div>

          <LoginForm nextPath={nextPath} expired={expired} />

          <div className="mt-6 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            The console keeps an opaque session key in an HTTP-only cookie and
            follows the backend session policy. Customer accounts cannot access
            this console.
          </div>
        </div>
      </section>
    </div>
  );
}

async function LoginRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawNext = searchParamValue(params.next);
  const nextPath = safeNextPath(rawNext ?? null);
  const expired = searchParamValue(params.expired) === "1";

  return <LoginGate nextPath={nextPath} expired={expired} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-svh place-items-center text-sm text-muted-foreground">
          Loading sign in…
        </div>
      }
    >
      <LoginRoute searchParams={searchParams} />
    </Suspense>
  );
}
