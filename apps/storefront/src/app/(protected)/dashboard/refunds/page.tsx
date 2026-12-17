"use client";

import { Button } from "@shop/ui/components/button";
import { useAuth } from "@/lib/auth";
import type { ReturnRequest } from "@/lib/store/types";
import Link from "next/link";
import { useEffect, useState } from "react";
import { myReturns } from "../returns/actions";

export default function DashboardRefundsPage() {
  const { session } = useAuth();
  const [returns, setReturns] = useState<ReturnRequest[] | null>(null);

  useEffect(() => {
    let active = true;
    const email = session?.user.email;
    if (!email) return;
    myReturns(email).then((list) => { if (active) setReturns(list); });
    return () => { active = false; };
  }, [session?.user.email]);

  const refunds = (returns ?? []).filter((r) => r.refundStatus !== "not_requested");

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Refunds</h1>
      <p className="text-sm text-muted-foreground">
        Refund status is shown separately from return status. Refunds are processed manually per policy; no automatic refund is promised.
      </p>

      {returns === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : refunds.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="font-medium">No refunds</p>
          <p className="mt-1 text-sm text-muted-foreground">Refunds appear here once a return is approved.</p>
          <Button asChild className="mt-4" variant="outline"><Link href="/dashboard/returns">View returns</Link></Button>
        </div>
      ) : (
        <ul className="divide-y rounded-lg border">
          {refunds.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{r.id}</p>
                <p className="text-xs text-muted-foreground">Order {r.orderId} · Return {r.status}</p>
              </div>
              <span className="rounded-full border px-3 py-1 text-xs font-medium capitalize">{r.refundStatus.replace(/_/g, " ")}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
