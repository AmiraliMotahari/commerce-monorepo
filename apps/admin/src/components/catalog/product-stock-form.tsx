"use client";

import { useState } from "react";
import { useStateAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import {
  Field,
  FieldError,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";

import { setStockAction } from "@/actions/products";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import { firstFieldError } from "@/lib/action-result";

export function ProductStockForm({
  productId,
  stock,
}: {
  productId: string;
  stock: number;
}) {
  const { formAction, result, isPending } = useStateAction(setStockAction, {
    onSuccess: ({ data }) => {
      toast.success(data?.message ?? "Stock updated.");
    },
  });
  const [quantity, setQuantity] = useState(String(stock));

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="productId" value={productId} />
      <ActionFeedback result={result} />
      <Field data-invalid={Boolean(firstFieldError(result, "quantity"))}>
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
          aria-invalid={Boolean(firstFieldError(result, "quantity"))}
          required
        />
        <FieldError>{firstFieldError(result, "quantity")}</FieldError>
      </Field>
      <SubmitButton
        variant="outline"
        className="w-full"
        pendingText="Updating stock…"
        pending={isPending}
      >
        Update stock
      </SubmitButton>
    </form>
  );
}
