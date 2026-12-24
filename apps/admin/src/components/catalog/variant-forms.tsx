"use client";

import { useState } from "react";
import { PlusIcon, SaveIcon } from "lucide-react";
import { useStateAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import { Checkbox } from "@shop/ui/components/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";

import { addVariantAction, updateVariantAction } from "@/actions/products";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import { firstFieldError } from "@/lib/action-result";
import type { ProductVariantResponse } from "@/lib/api/contracts";
import { formatAmount } from "@/lib/format";

export function AddVariantForm({ productId }: { productId: string }) {
  const [sku, setSku] = useState("");
  const [options, setOptions] = useState("{}");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("0");
  const { formAction, result, isPending, reset } = useStateAction(
    addVariantAction,
    {
      onSuccess: ({ data }) => {
        setSku("");
        setOptions("{}");
        setPrice("");
        setQuantity("0");
        toast.success(data?.message ?? "Variant added.");
        reset();
      },
    },
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />
      <ActionFeedback result={result} />

      <FieldGroup className="gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(firstFieldError(result, "sku"))}>
            <FieldLabel htmlFor="new-variant-sku">SKU</FieldLabel>
            <Input
              id="new-variant-sku"
              name="sku"
              className="h-9 font-mono text-xs"
              value={sku}
              onChange={(event) => setSku(event.target.value)}
              placeholder="SHIRT-BLK-M"
              maxLength={64}
              aria-invalid={Boolean(firstFieldError(result, "sku"))}
              required
            />
            <FieldError>{firstFieldError(result, "sku")}</FieldError>
          </Field>

          <Field data-invalid={Boolean(firstFieldError(result, "options"))}>
            <FieldLabel htmlFor="new-variant-options">
              Options (JSON object)
            </FieldLabel>
            <Input
              id="new-variant-options"
              name="options"
              className="h-9 font-mono text-xs"
              value={options}
              onChange={(event) => setOptions(event.target.value)}
              placeholder={'{"size":"M"}'}
              aria-invalid={Boolean(firstFieldError(result, "options"))}
              required
            />
            <FieldError>{firstFieldError(result, "options")}</FieldError>
          </Field>

          <Field data-invalid={Boolean(firstFieldError(result, "price"))}>
            <FieldLabel htmlFor="new-variant-price">Price</FieldLabel>
            <Input
              id="new-variant-price"
              name="price"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className="h-9 tabular-nums md:text-sm"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              aria-invalid={Boolean(firstFieldError(result, "price"))}
              required
            />
            <FieldError>{firstFieldError(result, "price")}</FieldError>
          </Field>

          <Field data-invalid={Boolean(firstFieldError(result, "quantity"))}>
            <FieldLabel htmlFor="new-variant-quantity">
              Available quantity
            </FieldLabel>
            <Input
              id="new-variant-quantity"
              name="quantity"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              className="h-9 tabular-nums md:text-sm"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              aria-invalid={Boolean(firstFieldError(result, "quantity"))}
              required
            />
            <FieldError>{firstFieldError(result, "quantity")}</FieldError>
          </Field>
        </div>
      </FieldGroup>

      <SubmitButton pendingText="Adding variant…" pending={isPending}>
        <PlusIcon />
        Add variant
      </SubmitButton>
    </form>
  );
}

export function VariantEditForm({
  productId,
  variant,
}: {
  productId: string;
  variant: ProductVariantResponse;
}) {
  const { formAction, result, isPending } = useStateAction(
    updateVariantAction,
    {
      onSuccess: ({ data }) => {
        toast.success(data?.message ?? "Variant updated.");
      },
    },
  );
  const [price, setPrice] = useState(String(variant.price));
  const [quantity, setQuantity] = useState(
    String(variant.available_quantity),
  );
  const [isActive, setIsActive] = useState(variant.is_active ?? true);

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-xl border border-border bg-card p-4"
    >
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="variantId" value={variant.id} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-sm font-medium">
            {variant.sku || "No SKU"}
          </p>
          <pre className="mt-1 max-w-full overflow-x-auto rounded-md bg-muted/60 px-2 py-1 font-mono text-[11px] leading-5 text-muted-foreground">
            {JSON.stringify(variant.options ?? {}, null, 0)}
          </pre>
        </div>
        <p className="text-xs text-muted-foreground">
          Current price {formatAmount(variant.price)}
        </p>
      </div>

      <ActionFeedback result={result} />

      <div className="grid gap-3 sm:grid-cols-2">
        <Field data-invalid={Boolean(firstFieldError(result, "price"))}>
          <FieldLabel htmlFor={`variant-price-${variant.id}`}>
            Price
          </FieldLabel>
          <Input
            id={`variant-price-${variant.id}`}
            name="price"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            className="h-9 tabular-nums md:text-sm"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            aria-invalid={Boolean(firstFieldError(result, "price"))}
            required
          />
          <FieldError>{firstFieldError(result, "price")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(firstFieldError(result, "quantity"))}>
          <FieldLabel htmlFor={`variant-quantity-${variant.id}`}>
            Quantity
          </FieldLabel>
          <Input
            id={`variant-quantity-${variant.id}`}
            name="quantity"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            className="h-9 tabular-nums md:text-sm"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            aria-invalid={Boolean(firstFieldError(result, "quantity"))}
            required
          />
          <FieldError>{firstFieldError(result, "quantity")}</FieldError>
        </Field>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor={`variant-active-${variant.id}`}
          className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground"
        >
          <Checkbox
            id={`variant-active-${variant.id}`}
            checked={isActive}
            onCheckedChange={(checked) => setIsActive(checked === true)}
          />
          Active for purchase
        </label>
        <input
          type="hidden"
          name="is_active"
          value={isActive ? "on" : "off"}
        />
        <SubmitButton size="sm" pendingText="Saving…" pending={isPending}>
          <SaveIcon />
          Save variant
        </SubmitButton>
      </div>
    </form>
  );
}
