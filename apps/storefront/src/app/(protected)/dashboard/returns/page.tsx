"use client";

import { Button } from "@shop/ui/components/button";
import { useAuth } from "@/lib/auth";
import type { ReturnRequest } from "@/lib/store/types";
import Link from "next/link";
import { useEffect, useState } from "react";
import { myReturns } from "./actions";

export default function DashboardReturnsPage() {
  const { session } = useAuth();
  const [returns, setReturns] = useState<ReturnRequest[] | null>(null);

  useEffect(() => {
    let active = true;
    const email = session?.user.email;
    if (!email) return;
    myReturns(email).then((list) => { if (active) setReturns(list); });
    return () => { active = false; };
  }, [session?.user.email]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Returns</h1>
      <p className="text-sm text-muted-foreground">Request a return from an order or track an existing return.</p>

      {returns === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : returns.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="font-medium">No return requests</p>
          <p className="mt-1 text-sm text-muted-foreground">You can request a return from an order.</p>
          <Button asChild className="mt-4" variant="outline"><Link href="/dashboard/orders">View orders</Link></Button>
        </div>
      ) : (
        <ul className="divide-y rounded-lg border">
          {returns.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{r.id}</p>
                <p className="text-xs text-muted-foreground">Order {r.orderId} · {r.items.length} item{r.items.length === 1 ? "" : "s"} · {r.reason}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  Return: {r.status.replace(/_/g, " ")} · Refund: {r.refundStatus.replace(/_/g, " ")} · {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
              <Button asChild variant="outline" size="sm"><Link href={`/returns/${r.id}?token=${r.accessToken}`}>View</Link></Button>
            </li>
          ))}
        </ul>
      )}

      <p className="text-sm text-muted-foreground"><Link href="/returns-policy" className="underline">Returns &amp; Refunds policy</Link></p>
    </div>
  );
}
