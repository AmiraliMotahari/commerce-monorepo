"use client";

import { Button } from "@shop/ui/components/button";
import { useAuth } from "@/lib/auth";
import { TICKET_CATEGORIES } from "@/lib/constants";
import type { SupportTicket } from "@/lib/store/types";
import Link from "next/link";
import { useEffect, useState } from "react";
import { myTickets } from "./actions";

export default function DashboardSupportPage() {
  const { session } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[] | null>(null);

  useEffect(() => {
    let active = true;
    const email = session?.user.email;
    if (!email) return;
    myTickets(email).then((list) => { if (active) setTickets(list); });
    return () => { active = false; };
  }, [session?.user.email]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Support</h1>
        <Button asChild><Link href="/support/submit">Submit a ticket</Link></Button>
      </div>

      <p className="text-sm text-muted-foreground">Need help? Open a ticket or check your existing conversations. No account needed to contact us.</p>

      {tickets === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : tickets.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="font-medium">No support tickets</p>
          <p className="mt-1 text-sm text-muted-foreground">You haven&apos;t opened any tickets.</p>
          <div className="mt-4 flex justify-center gap-3">
            <Button asChild variant="outline"><Link href="/support/submit">Submit a ticket</Link></Button>
            <Button asChild variant="ghost"><Link href="/faq">Browse FAQ</Link></Button>
          </div>
        </div>
      ) : (
        <ul className="divide-y rounded-lg border">
          {tickets.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{t.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {t.id} · {TICKET_CATEGORIES.find((c) => c.id === t.category)?.label ?? t.category} · {t.messages.length} message{t.messages.length === 1 ? "" : "s"}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{t.status.replace(/_/g, " ")} · {new Date(t.createdAt).toLocaleDateString()}</p>
              </div>
              <Button asChild variant="outline" size="sm"><Link href={`/support/ticket/${t.id}?token=${t.accessToken}`}>View</Link></Button>
            </li>
          ))}
        </ul>
      )}

      <p className="text-sm text-muted-foreground"><Link href="/support" className="underline">Support center</Link></p>
    </div>
  );
}
