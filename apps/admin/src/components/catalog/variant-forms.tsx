"use client";

import { useMemo, useState } from "react";
import { PlusIcon, SaveIcon } from "lucide-react";
import { useStateAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import { Checkbox } from "@shop/ui/components/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";

import { addVariantAction, updateVariantAction } from "@/actions/products";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import { firstFieldError } from "@/lib/action-result";
import type {
  CategorySchemaResponse,
  ProductVariantResponse,
} from "@/lib/api/contracts";
import {
  parseCatalogSchema,
  summarizeCatalogValue,
  type CatalogSchemaSection,
} from "@/lib/catalog-schema";
import { formatAmount } from "@/lib/format";
import { SchemaObjectEditor } from "./schema-object-editor";

function optionsSectionFromSchema(schema?: CategorySchemaResponse | null) {
  if (!schema) {
    return {
      supported: false,
      fields: [],
      reason:
        "No category schema version is available for this product, so enter options as a JSON object.",
    } satisfies CatalogSchemaSection;
  }
  return parseCatalogSchema(schema.definition).options;
}

export function AddVariantForm({
  productId,
  schema,
}: {
  productId: string;
  schema?: CategorySchemaResponse | null;
}) {
  const [sku, setSku] = useState("");
  const [options, setOptions] = useState("{}");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("0");
  const optionsSection = useMemo(
    () => optionsSectionFromSchema(schema),
    [schema],
  );
  const optionsInputId =
    optionsSection.supported && optionsSection.fields[0]
      ? `new-variant-options-${optionsSection.fields[0].key}`
      : "new-variant-options-json";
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
  const optionsError = firstFieldError(result, "options");

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="options" value={options} />
      <ActionFeedback result={result} />

      <FieldGroup className="gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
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

        <Field data-invalid={Boolean(optionsError)}>
          <FieldLabel htmlFor={optionsInputId}>Variant options</FieldLabel>
          <FieldDescription>
            {schema
              ? `Values are generated from schema version ${schema.version} for this product.`
              : "Enter a JSON object for this variant's options."}
          </FieldDescription>
          <SchemaObjectEditor
            key={
              schema
                ? `${schema.category_id}-${schema.version}`
                : "options-fallback"
            }
            idPrefix="new-variant-options"
            section={optionsSection}
            value={options}
            onChange={setOptions}
            invalid={Boolean(optionsError)}
            compact
          />
          <FieldError>{optionsError}</FieldError>
        </Field>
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
  schema,
}: {
  productId: string;
  variant: ProductVariantResponse;
  schema?: CategorySchemaResponse | null;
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
  const optionsSection = useMemo(
    () => (schema ? parseCatalogSchema(schema.definition).options : null),
    [schema],
  );
  const optionSummary = summarizeCatalogValue(
    optionsSection,
    variant.options ?? {},
  );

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
          {optionSummary.length > 0 ? (
            <dl className="mt-1.5 flex flex-wrap gap-1.5">
              {optionSummary.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center gap-1 rounded-md border border-border bg-muted/60 px-2 py-1 text-[11px]"
                >
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="font-medium text-foreground">
                    {item.displayValue}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-1 text-[11px] text-muted-foreground">
              No options set.
            </p>
          )}
          <p className="mt-1 text-[11px] text-muted-foreground">
            Options are fixed after creation.
          </p>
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
