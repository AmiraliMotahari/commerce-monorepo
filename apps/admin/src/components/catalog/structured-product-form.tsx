"use client";

import { useRef, useState } from "react";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { useStateAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import { Button } from "@shop/ui/components/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@shop/ui/components/native-select";
import { Textarea } from "@shop/ui/components/textarea";

import type {
  createStructuredProductAction,
  updateStructuredProductAction,
} from "@/actions/products";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import { firstFieldError, type ActionResultLike } from "@/lib/action-result";
import type {
  CategoryResponse,
  ProductResponse,
} from "@/lib/api/contracts";
import { prettyJson } from "@/lib/format";

type StructuredFormAction =
  | typeof createStructuredProductAction
  | typeof updateStructuredProductAction;

type VariantDraft = {
  id: number;
  sku: string;
  options: string;
  price: string;
  quantity: string;
};

function newVariant(id: number): VariantDraft {
  return {
    id,
    sku: "",
    options: "{}",
    price: "",
    quantity: "0",
  };
}

export function StructuredProductForm({
  action,
  categories,
  product,
  submitLabel = "Create structured product",
  pendingText = "Saving product…",
}: {
  action: StructuredFormAction;
  categories: CategoryResponse[];
  product?: ProductResponse;
  submitLabel?: string;
  pendingText?: string;
}) {
  const isEdit = Boolean(product);
  const { formAction, result, isPending } = useStateAction(action, {
    onSuccess: ({ data }) => {
      if (data?.message) toast.success(data.message);
    },
  });
  const [name, setName] = useState(product?.name ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [attributes, setAttributes] = useState(
    prettyJson(product?.attributes ?? {}),
  );
  const nextVariantId = useRef(2);
  const [variants, setVariants] = useState<VariantDraft[]>([
    newVariant(1),
  ]);

  const variantErrors = Object.entries(
    (result as ActionResultLike).validationErrors?.fieldErrors ?? {},
  )
    .filter(
      ([key]) => key === "variants" || key.startsWith("variants."),
    )
    .flatMap(([, messages]) => messages ?? []);

  function updateVariant(id: number, patch: Partial<VariantDraft>) {
    setVariants((current) =>
      current.map((variant) =>
        variant.id === id ? { ...variant, ...patch } : variant,
      ),
    );
  }

  function addVariant() {
    const id = nextVariantId.current;
    nextVariantId.current += 1;
    setVariants((current) => [...current, newVariant(id)]);
  }

  function removeVariant(id: number) {
    setVariants((current) =>
      current.length > 1
        ? current.filter((variant) => variant.id !== id)
        : current,
    );
  }

  const variantsPayload = JSON.stringify(
    variants.map(({ sku, options, price, quantity }) => ({
      sku,
      options,
      price,
      quantity,
    })),
  );

  return (
    <form action={formAction} className="space-y-6">
      {product ? (
        <input type="hidden" name="productId" value={product.id} />
      ) : null}
      {!isEdit ? (
        <input type="hidden" name="variants" value={variantsPayload} />
      ) : null}

      <ActionFeedback result={result} />

      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(firstFieldError(result, "name"))}>
          <FieldLabel htmlFor="structured-name">Name</FieldLabel>
          <Input
            id="structured-name"
            name="name"
            className="h-9 md:text-sm"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(firstFieldError(result, "name"))}
            maxLength={150}
            required
          />
          <FieldError>{firstFieldError(result, "name")}</FieldError>
        </Field>

        {!isEdit ? (
          <Field
            data-invalid={Boolean(firstFieldError(result, "category_id"))}
          >
            <FieldLabel htmlFor="structured-category">Category</FieldLabel>
            <NativeSelect
              id="structured-category"
              name="category_id"
              className="w-full [&_select]:h-9 [&_select]:md:text-sm"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              aria-invalid={Boolean(firstFieldError(result, "category_id"))}
              required
            >
              <NativeSelectOption value="">Select a category</NativeSelectOption>
              {categories.map((category) => (
                <NativeSelectOption key={category.id} value={category.id}>
                  {category.name || "Unnamed category"}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {categories.length === 0 ? (
              <FieldDescription>
                Create a category before adding products.
              </FieldDescription>
            ) : null}
            <FieldError>{firstFieldError(result, "category_id")}</FieldError>
          </Field>
        ) : null}

        <Field data-invalid={Boolean(firstFieldError(result, "description"))}>
          <FieldLabel htmlFor="structured-description">
            Description
          </FieldLabel>
          <Textarea
            id="structured-description"
            name="description"
            rows={4}
            className="min-h-24 md:text-sm"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={Boolean(firstFieldError(result, "description"))}
            maxLength={2000}
          />
          <FieldError>{firstFieldError(result, "description")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(firstFieldError(result, "attributes"))}>
          <FieldLabel htmlFor="structured-attributes">
            Product attributes (JSON)
          </FieldLabel>
          <Textarea
            id="structured-attributes"
            name="attributes"
            rows={7}
            spellCheck={false}
            className="min-h-36 font-mono text-xs md:text-xs"
            value={attributes}
            onChange={(event) => setAttributes(event.target.value)}
            aria-invalid={Boolean(firstFieldError(result, "attributes"))}
            required
          />
          <FieldDescription>
            Enter a JSON object that follows the category schema for this
            product.
          </FieldDescription>
          <FieldError>{firstFieldError(result, "attributes")}</FieldError>
        </Field>
      </FieldGroup>

      {!isEdit ? (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">Variants</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Add at least one purchasable variant with its own SKU and
                options.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addVariant}>
              <PlusIcon />
              Add variant
            </Button>
          </div>

          {variantErrors.length > 0 ? (
            <FieldError>{variantErrors[0]}</FieldError>
          ) : null}

          <div className="space-y-3">
            {variants.map((variant, index) => (
              <div
                key={variant.id}
                className="rounded-xl border border-border bg-muted/30 p-3"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Variant {index + 1}
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove variant ${index + 1}`}
                    disabled={variants.length <= 1}
                    onClick={() => removeVariant(variant.id)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_0.7fr_0.7fr]">
                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium text-muted-foreground"
                      htmlFor={`variant-sku-${variant.id}`}
                    >
                      SKU
                    </label>
                    <Input
                      id={`variant-sku-${variant.id}`}
                      className="h-9 bg-background md:text-sm"
                      value={variant.sku}
                      onChange={(event) =>
                        updateVariant(variant.id, { sku: event.target.value })
                      }
                      placeholder="SHIRT-BLK-M"
                      maxLength={64}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium text-muted-foreground"
                      htmlFor={`variant-options-${variant.id}`}
                    >
                      Options (JSON)
                    </label>
                    <Input
                      id={`variant-options-${variant.id}`}
                      className="h-9 bg-background font-mono text-xs"
                      value={variant.options}
                      onChange={(event) =>
                        updateVariant(variant.id, {
                          options: event.target.value,
                        })
                      }
                      placeholder={'{"size":"M"}'}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium text-muted-foreground"
                      htmlFor={`variant-price-${variant.id}`}
                    >
                      Price
                    </label>
                    <Input
                      id={`variant-price-${variant.id}`}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      className="h-9 bg-background tabular-nums md:text-sm"
                      value={variant.price}
                      onChange={(event) =>
                        updateVariant(variant.id, {
                          price: event.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-medium text-muted-foreground"
                      htmlFor={`variant-quantity-${variant.id}`}
                    >
                      Quantity
                    </label>
                    <Input
                      id={`variant-quantity-${variant.id}`}
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      className="h-9 bg-background tabular-nums md:text-sm"
                      value={variant.quantity}
                      onChange={(event) =>
                        updateVariant(variant.id, {
                          quantity: event.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <SubmitButton pendingText={pendingText} pending={isPending}>
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
