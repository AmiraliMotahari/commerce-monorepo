"use client";

import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";
import { lookupTicket } from "./actions";
import { useActionState } from "react";

export default function TicketLookupPage() {
  const [state, formAction, pending] = useActionState(lookupTicket, null);

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-bold">Find your ticket</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Enter your ticket reference and the email you used. Or open the secure link we emailed you. No account needed.
      </p>

      {state?.error === "not_found" ? (
        <p role="alert" className="mt-4 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          No ticket matches that reference and email. Check both and try again.
        </p>
      ) : null}
      {state?.error === "invalid" ? (
        <p role="alert" className="mt-4 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          Enter a valid ticket reference and email address.
        </p>
      ) : null}

      <form action={formAction} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reference">Ticket reference <span aria-hidden="true">*</span></Label>
          <Input id="reference" name="reference" required placeholder="TKT-1" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email <span aria-hidden="true">*</span></Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <Button type="submit" disabled={pending} aria-disabled={pending}>{pending ? "Looking up…" : "Find ticket"}</Button>
      </form>
    </div>
  );
}
