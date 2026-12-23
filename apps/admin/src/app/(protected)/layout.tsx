import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AdminShell } from "@/components/shared/admin-shell";
import { PageLoading } from "@/components/shared/page-loading";
import { getAppName } from "@/lib/branding";
import { readAdminSession } from "@/lib/auth/session";

async function ProtectedShell({ children }: { children: React.ReactNode }) {
  const session = await readAdminSession();
  if (!session) redirect("/login");

  return (
    <AdminShell
      appName={getAppName()}
      user={{ name: session.user.name, email: session.user.email }}
    >
      {children}
    </AdminShell>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-5xl px-6 py-12">
          <PageLoading />
        </div>
      }
    >
      <ProtectedShell>{children}</ProtectedShell>
    </Suspense>
  );
}
