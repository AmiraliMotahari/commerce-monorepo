"use client";

import { Button } from "@shop/ui/components/button";
import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { useState } from "react";

export default function ProfilePage() {
  const { session } = useAuth();
  const user = session?.user;
  const [name, setName] = useState(user?.name ?? "");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Profile</h1>

      <div className="rounded-lg border p-4">
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-muted-foreground">Email</dt><dd className="font-medium">{user?.email}</dd></div>
          <div><dt className="text-muted-foreground">Name</dt><dd className="font-medium">{user?.name || "—"}</dd></div>
          <div><dt className="text-muted-foreground">Email verified</dt><dd>{user?.emailVerified ? "Yes" : "No"}</dd></div>
          <div><dt className="text-muted-foreground">Member since</dt><dd>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</dd></div>
        </dl>
        {!user?.emailVerified ? (
          <p className="mt-3 text-sm text-muted-foreground">
            <Link href="/auth/verify-email" className="underline">Verify your email</Link>
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="text-sm font-medium">Name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-md border px-3 py-2 text-sm" />
        <p className="text-xs text-muted-foreground">Dummy profile editing isn&apos;t persisted in this demo.</p>
        <div><Button type="button" variant="outline" onClick={() => setName(user?.name ?? "")}>Reset</Button></div>
      </div>

      <p className="text-sm text-muted-foreground">
        <Link href="/auth/reset-password" className="underline">Change password</Link>
      </p>
    </div>
  );
}
