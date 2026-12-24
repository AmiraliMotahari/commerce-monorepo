"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  BookOpenTextIcon,
  Loader2Icon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { useAction, useStateAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@shop/ui/components/alert";
import { Badge } from "@shop/ui/components/badge";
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
import { loadCategorySchemaAction } from "@/actions/schemas";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import { firstFieldError, type ActionResultLike } from "@/lib/action-result";
import type {
  CategoryResponse,
  CategorySchemaResponse,
  ProductResponse,
} from "@/lib/api/contracts";
import {
  parseCatalogSchema,
  type CatalogSchemaSection,
} from "@/lib/catalog-schema";
import { prettyJson } from "@/lib/format";
import { SchemaObjectEditor } from "./schema-object-editor";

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

type SchemaLoadStatus = "idle" | "loading" | "ready" | "missing" | "error";

export function StructuredProductForm({
  action,
  categories,
  product,
  schema,
  submitLabel = "Create structured product",
  pendingText = "Saving product…",
}: {
  action: StructuredFormAction;
  categories: CategoryResponse[];
  product?: ProductResponse;
  schema?: CategorySchemaResponse | null;
  submitLabel?: string;
  pendingText?: string;
}) {
  const isEdit = Boolean(product);
  const { formAction, result, isPending } = useStateAction(action, {
    onSuccess: ({ data }) => {
      if (data?.message) toast.success(data.message);
    },
  });
  const { executeAsync: loadSchema } = useAction(loadCategorySchemaAction);
  const [name, setName] = useState(product?.name ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [attributes, setAttributes] = useState(
    prettyJson(product?.attributes ?? {}),
  );
  const [activeSchema, setActiveSchema] =
    useState<CategorySchemaResponse | null>(schema ?? null);
  const [schemaStatus, setSchemaStatus] = useState<SchemaLoadStatus>(
    isEdit ? (schema ? "ready" : "missing") : "idle",
  );
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const schemaRequestRef = useRef(0);
  const nextVariantId = useRef(2);
  const [variants, setVariants] = useState<VariantDraft[]>([
    newVariant(1),
  ]);

  const schemaView = useMemo(
    () => (activeSchema ? parseCatalogSchema(activeSchema.definition) : null),
    [activeSchema],
  );
  const attributesSection: CatalogSchemaSection | null =
    schemaView?.attributes ?? null;
  const optionsSection: CatalogSchemaSection | null =
    schemaView?.options ?? null;
  const schemaLink = activeSchema
    ? `/schemas?category=${encodeURIComponent(activeSchema.category_id)}&version=${activeSchema.version}`
    : categoryId
      ? `/schemas?category=${encodeURIComponent(categoryId)}`
      : "/schemas";

  async function loadSchemaForCategory(nextCategoryId: string) {
    const requestId = schemaRequestRef.current + 1;
    schemaRequestRef.current = requestId;
    setActiveSchema(null);
    setSchemaError(null);

    if (!nextCategoryId) {
      setSchemaStatus("idle");
      return;
    }

    setSchemaStatus("loading");

    try {
      const loadResult = await loadSchema({ categoryId: nextCategoryId });
      if (requestId !== schemaRequestRef.current) return;

      if (loadResult.data) {
        setActiveSchema(loadResult.data);
        setSchemaStatus("ready");
        return;
      }
      if (loadResult.data === null) {
        setSchemaStatus("missing");
        return;
      }

      setSchemaStatus("error");
      setSchemaError(
        loadResult.serverError?.message ??
          "Could not load the category schema.",
      );
    } catch {
      if (requestId !== schemaRequestRef.current) return;
      setSchemaStatus("error");
      setSchemaError("Could not load the category schema.");
    }
  }

  function handleCategoryChange(nextCategoryId: string) {
    if (nextCategoryId === categoryId) return;
    setCategoryId(nextCategoryId);
    setAttributes("{}");
    setVariants((current) =>
      current.map((variant) => ({ ...variant, options: "{}" })),
    );
    void loadSchemaForCategory(nextCategoryId);
  }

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
  const fallbackAttributesSection: CatalogSchemaSection = {
    supported: false,
    fields: [],
    reason:
      "No category schema version is available for this product, so enter its attributes as a JSON object.",
  };
  const attributesEditorSection = isEdit
    ? (attributesSection ?? fallbackAttributesSection)
    : attributesSection;
  const attributesInputId =
    attributesEditorSection?.supported && attributesEditorSection.fields[0]
      ? `structured-attributes-${attributesEditorSection.fields[0].key}`
      : "structured-attributes-json";
  const canSubmit = isEdit || schemaStatus === "ready";

  return (
    <form action={formAction} className="space-y-6">
      {product ? (
        <input type="hidden" name="productId" value={product.id} />
      ) : null}
      <input type="hidden" name="attributes" value={attributes} />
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
              onChange={(event) => handleCategoryChange(event.target.value)}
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
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <FieldLabel
                htmlFor={
                  attributesEditorSection ? attributesInputId : undefined
                }
              >
                Product attributes
              </FieldLabel>
              <FieldDescription>
                {isEdit
                  ? "These fields come from the schema version pinned to this product."
                  : "Choose a category to load its published schema, then fill in the generated fields."}
              </FieldDescription>
            </div>
            {activeSchema ? (
              <div className="flex shrink-0 items-center gap-1.5">
                <Badge variant="outline">
                  Schema v{activeSchema.version}
                </Badge>
                <Button asChild variant="ghost" size="sm">
                  <Link href={schemaLink}>
                    <BookOpenTextIcon />
                    View schema
                  </Link>
                </Button>
              </div>
            ) : null}
          </div>

          {isEdit ? (
            attributesEditorSection ? (
              <SchemaObjectEditor
                key={`${activeSchema?.category_id ?? "edit"}-${activeSchema?.version ?? "none"}`}
                idPrefix="structured-attributes"
                section={attributesEditorSection}
                value={attributes}
                onChange={setAttributes}
                invalid={Boolean(firstFieldError(result, "attributes"))}
              />
            ) : null
          ) : schemaStatus === "idle" ? (
            <p className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
              Select a category to load its attribute fields.
            </p>
          ) : schemaStatus === "loading" ? (
            <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-4 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" />
              Loading category schema…
            </div>
          ) : schemaStatus === "missing" ? (
            <Alert>
              <AlertTriangleIcon />
              <AlertDescription>
                This category has no published schema.{" "}
                <Link
                  href={schemaLink}
                  className="font-medium underline underline-offset-4"
                >
                  Open the schema builder
                </Link>{" "}
                to create and publish one before creating a structured product.
              </AlertDescription>
            </Alert>
          ) : schemaStatus === "error" ? (
            <Alert variant="destructive">
              <AlertTriangleIcon />
              <AlertDescription>
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    {schemaError ?? "Could not load the category schema."}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void loadSchemaForCategory(categoryId)}
                  >
                    Try again
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          ) : attributesEditorSection ? (
            <SchemaObjectEditor
              key={`${activeSchema?.category_id ?? categoryId}-${activeSchema?.version ?? "none"}`}
              idPrefix="structured-attributes"
              section={attributesEditorSection}
              value={attributes}
              onChange={setAttributes}
              invalid={Boolean(firstFieldError(result, "attributes"))}
            />
          ) : null}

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

                <div className="grid gap-3 sm:grid-cols-3">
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

                <div className="mt-3 space-y-1.5">
                  <label
                    className="text-xs font-medium text-muted-foreground"
                    htmlFor={
                      schemaStatus === "ready" && optionsSection
                        ? optionsSection.supported && optionsSection.fields[0]
                          ? `variant-options-${variant.id}-${optionsSection.fields[0].key}`
                          : `variant-options-${variant.id}-json`
                        : undefined
                    }
                  >
                    Variant options
                  </label>

                  {schemaStatus === "ready" && optionsSection ? (
                    <SchemaObjectEditor
                      key={`${variant.id}-${activeSchema?.category_id ?? categoryId}-${activeSchema?.version ?? "none"}`}
                      idPrefix={`variant-options-${variant.id}`}
                      section={optionsSection}
                      value={variant.options}
                      onChange={(nextOptions) =>
                        updateVariant(variant.id, { options: nextOptions })
                      }
                      compact
                    />
                  ) : (
                    <p className="rounded-lg border border-dashed border-border px-3 py-3 text-xs text-muted-foreground">
                      {schemaStatus === "idle"
                        ? "Select a category to load the variant option fields."
                        : schemaStatus === "loading"
                          ? "Loading variant option fields…"
                          : schemaStatus === "missing"
                            ? "Publish a category schema to configure variant options."
                            : schemaStatus === "error"
                              ? "Variant option fields are unavailable until the category schema loads."
                              : "Variant option fields are unavailable."}
                    </p>
                  )}

                  <p className="text-[11px] text-muted-foreground">
                    Options must match the category schema. SKU and options are
                    fixed once saved.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <SubmitButton
        pendingText={pendingText}
        pending={isPending}
        disabled={!canSubmit}
      >
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
