import { Suspense } from "react";

import { AdminShell } from "@/components/shared/admin-shell";
import { PageLoading } from "@/components/shared/page-loading";
import { getProfile } from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { getAppName } from "@/lib/branding";
import { requireAdmin } from "@/lib/auth/guard";

async function ProtectedShell({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const profile = unwrapServiceResult(await getProfile(session.sessionKey));

  return (
    <AdminShell
      appName={getAppName()}
      user={{ name: profile.name ?? null, email: profile.email ?? "" }}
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
