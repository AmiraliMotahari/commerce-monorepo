"use client";

import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { session, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !session) router.replace("/auth/login");
  }, [ready, session, router]);

  if (!ready) {
    return <p className="p-8 text-center text-sm text-muted-foreground">Loading…</p>;
  }

  if (!session) return null;

  return <>{children}</>;
}
