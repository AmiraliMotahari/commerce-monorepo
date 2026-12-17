"use client";

import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";
import { Textarea } from "@shop/ui/components/textarea";
import type { Order } from "@/lib/store/types";
import { RETURN_REASONS } from "@/lib/constants";
import { notFound } from "next/navigation";
import { useActionState, useState } from "react";
import { submitReturn } from "@/app/(protected)/orders/[id]/return/actions";

const ERRORS: Record<string, string> = {
  no_items: "Select at least one product to return.",
  quantity: "Enter a valid quantity (1 up to the quantity ordered).",
  reason: "Select a return reason.",
  inaccessible: "This order can't be accessed. Reopen your secure link.",
};

export default function ReturnRequestPage({
  order,
  token,
}: {
  order: Order;
  token: string;
}) {
  const [state, formAction, pending] = useActionState(submitReturn, null);
  const [selected, setSelected] = useState<Record<number, boolean>>({});
  const [maxQtyError, setMaxQtyError] = useState(false);

  if (order.lines.length === 0) return notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold">Request a return</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Order <span className="font-semibold">{order.id}</span>, placed{" "}
        {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(order.createdAt))}
      </p>

      <div className="mt-4 rounded-lg border bg-muted p-4 text-sm">
        <h2 className="font-semibold">Return policy</h2>
        <p className="mt-1 text-muted-foreground">
          Returns are accepted per the store&apos;s return policy (see the Returns &amp; Refunds page). Submitting this request
          <span className="font-medium"> does not automatically approve</span> your return; the merchant reviews it. Refunds are
          processed manually — no automatic refund is issued.
        </p>
      </div>

      {state?.error ? (
        <p role="alert" className="mt-4 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          {ERRORS[state.error] ?? "Something went wrong."}
        </p>
      ) : null}
      {maxQtyError ? (
        <p role="alert" className="mt-4 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          Quantity can&apos;t exceed the quantity ordered.
        </p>
      ) : null}

      <form action={formAction} className="mt-6 space-y-6">
        <input type="hidden" name="orderId" value={order.id} />
        <input type="hidden" name="token" value={token} />

        <fieldset className="space-y-3">
          <legend className="text-lg font-semibold">Select products</legend>
          {order.lines.map((line, i) => (
            <div key={i} className="flex items-center gap-3 rounded-md border p-3 text-sm">
              <input
                type="checkbox"
                id={`item-${i}`}
                name={`item-${i}`}
                checked={!!selected[i]}
                onChange={(e) => setSelected((s) => ({ ...s, [i]: e.target.checked }))}
                className="size-4"
              />
              <Label htmlFor={`item-${i}`} className="flex-1 font-normal">
                {line.title} {line.variantTitle && line.variantTitle !== "Default Title" ? `(${line.variantTitle})` : ""}
                <span className="block text-xs text-muted-foreground">Ordered: {line.quantity}</span>
              </Label>
              {selected[i] ? (
                <div className="flex items-center gap-1">
                  <Label htmlFor={`qty-${i}`} className="sr-only">Quantity to return</Label>
                  <Input
                    id={`qty-${i}`}
                    name={`qty-${i}`}
                    type="number"
                    min={1}
                    max={line.quantity}
                    defaultValue={1}
                    className="w-20"
                    aria-label="Quantity to return"
                    onChange={(e) => setMaxQtyError(Number(e.target.value) > line.quantity)}
                  />
                </div>
              ) : (
                <input type="hidden" name={`qty-${i}`} value={0} />
              )}
            </div>
          ))}
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reason">Return reason <span aria-hidden="true">*</span></Label>
          <select id="reason" name="reason" required defaultValue="" className="w-full rounded-md border bg-background px-3 py-2 text-sm">
            <option value="" disabled>Select a reason…</option>
            {RETURN_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="description">Additional description (optional)</Label>
          <Textarea id="description" name="description" />
        </div>

        <p className="text-xs text-muted-foreground">
          Items must be returned in original condition per the return policy. Image attachments aren&apos;t supported in this demo.
        </p>

        <Button type="submit" disabled={pending} aria-disabled={pending}>
          {pending ? "Submitting…" : "Submit return request"}
        </Button>
      </form>
    </div>
  );
}
