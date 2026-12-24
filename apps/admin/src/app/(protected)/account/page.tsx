import { Suspense } from "react";
import { ShieldCheckIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shop/ui/components/card";
import { Separator } from "@shop/ui/components/separator";

import {
  AccountProfileForm,
  PasswordChangeForm,
} from "@/components/account/account-forms";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import { getProfile } from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";
import { shortId } from "@/lib/format";

export default function AccountPage() {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <AccountPageContent />
    </Suspense>
  );
}

async function AccountPageContent() {
  const session = await requireAdmin();
  const profile = unwrapServiceResult(
    await getProfile(session.sessionKey),
  );
  const email = profile.email ?? "";
  const name = profile.name ?? "";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account"
        description="Manage the administrator profile and sign-in credentials for this console."
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>
              Your display name appears in the workspace sidebar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AccountProfileForm initialName={name} email={email} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>
              Choose a strong password that you do not reuse elsewhere.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordChangeForm />
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/80">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheckIcon className="size-4 text-primary" />
            Session details
          </CardTitle>
          <CardDescription>
            The console stores an opaque API session key in an HTTP-only
            cookie and lets the backend enforce its lifetime.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted-foreground">Account ID</dt>
              <dd
                className="mt-1 font-mono text-xs"
                title={profile.id}
              >
                {shortId(profile.id, 18)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Role</dt>
              <dd className="mt-1 font-medium capitalize">{profile.role}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Session lifetime</dt>
              <dd className="mt-1 font-medium">Backend-managed</dd>
            </div>
          </dl>
          <Separator className="my-4" />
          <p className="text-xs leading-5 text-muted-foreground">
            Signing out clears the console session and ends the API session.
            When a session expires, the next protected request returns you to
            the sign-in screen.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
