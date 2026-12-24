"use client";

import { useState } from "react";
import { useStateAction } from "next-safe-action/hooks";
import { toast } from "sonner";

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
  createProductAction,
  updateProductAction,
} from "@/actions/products";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import { firstFieldError } from "@/lib/action-result";
import type { CategoryResponse } from "@/lib/api/contracts";

type ProductFormAction =
  | typeof createProductAction
  | typeof updateProductAction;

export function ProductForm({
  action,
  categories,
  product,
  submitLabel = "Create product",
  pendingText = "Saving product…",
}: {
  action: ProductFormAction;
  categories: CategoryResponse[];
  product?: {
    id: string;
    name?: string | null;
    description?: string | null;
    price: number;
    category_id: string;
  };
  submitLabel?: string;
  pendingText?: string;
}) {
  const { formAction, result, isPending } = useStateAction(action, {
    onSuccess: ({ data }) => {
      if (data?.message) toast.success(data.message);
    },
  });
  const [name, setName] = useState(product?.name ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [price, setPrice] = useState(
    product ? String(product.price) : "",
  );
  const [description, setDescription] = useState(product?.description ?? "");

  return (
    <form action={formAction} className="space-y-5">
      {product ? (
        <input type="hidden" name="productId" value={product.id} />
      ) : null}

      <ActionFeedback result={result} />

      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(firstFieldError(result, "name"))}>
          <FieldLabel htmlFor="product-name">Name</FieldLabel>
          <Input
            id="product-name"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            data-invalid={Boolean(firstFieldError(result, "category_id"))}
          >
            <FieldLabel htmlFor="product-category">Category</FieldLabel>
            <NativeSelect
              id="product-category"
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

          <Field data-invalid={Boolean(firstFieldError(result, "price"))}>
            <FieldLabel htmlFor="product-price">Price</FieldLabel>
            <Input
              id="product-price"
              name="price"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              className="h-9 tabular-nums md:text-sm"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              aria-invalid={Boolean(firstFieldError(result, "price"))}
              required
            />
            <FieldError>{firstFieldError(result, "price")}</FieldError>
          </Field>
        </div>

        <Field data-invalid={Boolean(firstFieldError(result, "description"))}>
          <FieldLabel htmlFor="product-description">Description</FieldLabel>
          <Textarea
            id="product-description"
            name="description"
            rows={5}
            className="min-h-28 md:text-sm"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={Boolean(firstFieldError(result, "description"))}
            maxLength={2000}
          />
          <FieldDescription>
            Optional storefront copy. Up to 2,000 characters.
          </FieldDescription>
          <FieldError>{firstFieldError(result, "description")}</FieldError>
        </Field>
      </FieldGroup>

      <SubmitButton pendingText={pendingText} pending={isPending}>
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
