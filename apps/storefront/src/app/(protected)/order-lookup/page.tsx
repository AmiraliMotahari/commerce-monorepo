"use client";

import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";
import { lookupOrder } from "./actions";
import Link from "next/link";
import { useActionState } from "react";

export default function OrderLookupPage() {
  const [state, formAction, pending] = useActionState(lookupOrder, null);

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-bold">Order lookup</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Enter your order reference and the email used at checkout. No account needed.
        You can find your order reference in your confirmation email and on the order confirmation page.
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        For security we verify your email before showing order details.
      </p>

      {state?.error === "not_found" ? (
        <p role="alert" className="mt-4 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          No order matches that reference and email. Check both and try again.
        </p>
      ) : null}
      {state?.error === "invalid" ? (
        <p role="alert" className="mt-4 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          Please enter a valid order reference and email address.
        </p>
      ) : null}

      <form action={formAction} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reference">Order reference <span aria-hidden="true">*</span></Label>
          <Input id="reference" name="reference" required placeholder="ORD-1001" autoComplete="off" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email <span aria-hidden="true">*</span></Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <Button type="submit" disabled={pending} aria-disabled={pending}>
          {pending ? "Looking up…" : "Find order"}
        </Button>
      </form>

      <p className="mt-4 text-sm text-muted-foreground">
        Not sure? <Link href="/support" className="underline">Contact support</Link>.
      </p>
    </div>
  );
}
