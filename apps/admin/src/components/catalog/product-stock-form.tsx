"use client";

import { useActionState, useState } from "react";

import {
  Field,
  FieldError,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";

import { setStockAction } from "@/actions/products";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import {
  firstFieldError,
  initialActionState,
} from "@/lib/action-state";

export function ProductStockForm({
  productId,
  stock,
}: {
  productId: string;
  stock: number;
}) {
  const [state, formAction] = useActionState(
    setStockAction,
    initialActionState,
  );
  const [quantity, setQuantity] = useState(String(stock));

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="productId" value={productId} />
      <ActionFeedback state={state} />
      <Field data-invalid={Boolean(firstFieldError(state, "quantity"))}>
        <FieldLabel htmlFor={`stock-${productId}`}>Units in stock</FieldLabel>
        <Input
          id={`stock-${productId}`}
          name="quantity"
          type="number"
          inputMode="numeric"
          min="0"
          step="1"
          className="h-9 bg-background tabular-nums md:text-sm"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          aria-invalid={Boolean(firstFieldError(state, "quantity"))}
          required
        />
        <FieldError>{firstFieldError(state, "quantity")}</FieldError>
      </Field>
      <SubmitButton
        variant="outline"
        className="w-full"
        pendingText="Updating stock…"
      >
        Update stock
      </SubmitButton>
    </form>
  );
}
