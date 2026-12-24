import { z } from "zod";

export function formDataSchema<Schema extends z.ZodTypeAny>(
  schema: Schema,
  extract: (formData: FormData) => unknown,
) {
  return z.instanceof(FormData).transform((formData, ctx) => {
    const parsed = schema.safeParse(extract(formData));

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        ctx.addIssue({
          code: "custom",
          path: issue.path.length > 1 ? [issue.path[0]] : issue.path,
          message: issue.message,
        });
      }
      return z.NEVER;
    }

    return parsed.data;
  });
}

export function formBoolean(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}

function emptyStringAsUndefined(value: unknown) {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
}

function numberField(schema: z.ZodNumber) {
  return z.preprocess(emptyStringAsUndefined, z.coerce.number().pipe(schema));
}

export const uuidSchema = z.uuid("Enter a valid identifier.");

export const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be ${max} characters or fewer.`);

export const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer.`)
    .optional()
    .transform((value) => (value ? value : null));

export const priceSchema = numberField(
  z.number().min(0.01, "Price must be at least 0.01.").max(99999999.99, "Price is too large."),
);

export const variantPriceSchema = numberField(
  z.number().min(0, "Variant price cannot be negative.").max(99999999.99, "Variant price is too large."),
);

export const quantitySchema = numberField(
  z
    .number()
    .int("Quantity must be a whole number.")
    .min(0, "Quantity cannot be negative.")
    .max(100000000, "Quantity is too large."),
);

export const optionalQuantitySchema = numberField(
  z
    .number()
    .int("Quantity must be a whole number.")
    .min(0, "Quantity cannot be negative.")
    .max(100000000, "Quantity is too large."),
);

export const loginSchema = z.object({
  email: z.email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Password is required.").max(128),
});

export const categorySchema = z.object({
  name: requiredText("Category name", 120),
});

export const simpleProductSchema = z.object({
  category_id: uuidSchema,
  name: requiredText("Product name", 150),
  description: optionalText("Description", 2000),
  price: priceSchema,
});

export const variantOptionsSchema = z
  .string()
  .trim()
  .min(1, "Options are required.")
  .transform((value, ctx) => {
    try {
      const parsed: unknown = JSON.parse(value);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        ctx.addIssue({
          code: "custom",
          message: "Options must be a JSON object.",
        });
        return z.NEVER;
      }
      return parsed as Record<string, unknown>;
    } catch {
      ctx.addIssue({
        code: "custom",
        message: "Options must be valid JSON.",
      });
      return z.NEVER;
    }
  });

export const variantSchema = z.object({
  sku: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/,
      "SKU must start with a letter or number and use only letters, numbers, underscores, or hyphens.",
    ),
  options: variantOptionsSchema,
  price: variantPriceSchema,
  quantity: quantitySchema,
});

export const variantsJsonSchema = z
  .string()
  .trim()
  .min(1, "Add at least one variant.")
  .transform((value, ctx) => {
    try {
      const parsed: unknown = JSON.parse(value);
      const result = z.array(variantSchema).min(1).max(100).safeParse(parsed);
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.addIssue({
            code: "custom",
            path: issue.path,
            message: issue.message,
          });
        }
        return z.NEVER;
      }
      return result.data;
    } catch {
      ctx.addIssue({
        code: "custom",
        message: "Variants must be valid JSON.",
      });
      return z.NEVER;
    }
  });

export const variantUpdateSchema = z.object({
  productId: uuidSchema,
  variantId: uuidSchema,
  price: variantPriceSchema,
  quantity: quantitySchema,
  is_active: z.boolean(),
});

export const jsonObjectSchema = z
  .string()
  .trim()
  .min(1, "JSON is required.")
  .transform((value, ctx) => {
    try {
      const parsed: unknown = JSON.parse(value);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a JSON object.",
        });
        return z.NEVER;
      }
      return parsed as Record<string, unknown>;
    } catch {
      ctx.addIssue({
        code: "custom",
        message: "Enter valid JSON.",
      });
      return z.NEVER;
    }
  });

export const structuredProductSchema = z.object({
  category_id: uuidSchema,
  name: requiredText("Product name", 150),
  description: optionalText("Description", 2000),
  attributes: jsonObjectSchema,
  variants: variantsJsonSchema,
});

export const structuredProductUpdateSchema = z.object({
  productId: uuidSchema,
  name: requiredText("Product name", 150),
  description: optionalText("Description", 2000),
  attributes: jsonObjectSchema,
});

export const stockSchema = z.object({
  productId: uuidSchema,
  quantity: optionalQuantitySchema,
});

export const orderStatusValues = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const orderStatusSchema = z.enum(orderStatusValues);

export const orderStatusUpdateSchema = z.object({
  orderId: uuidSchema,
  status: orderStatusSchema,
});

export const schemaVersionSchema = z.coerce
  .number()
  .int("Version must be a whole number.")
  .min(1, "Version must be at least 1.");

export const categorySchemaLookupSchema = z.object({
  categoryId: uuidSchema,
});

export const schemaCreateSchema = z.object({
  categoryId: uuidSchema,
  definition: jsonObjectSchema,
});

export const schemaLifecycleSchema = z.object({
  categoryId: uuidSchema,
  version: schemaVersionSchema,
});

export const profileSchema = z.object({
  name: requiredText("Name", 120),
});

export const passwordChangeSchema = z
  .object({
    current_password: z.string().max(128).min(1, "Current password is required."),
    new_password: z
      .string()
      .min(12, "New password must be at least 12 characters.")
      .max(128, "New password must be 128 characters or fewer."),
    confirm_password: z.string(),
  })
  .refine((value) => value.new_password === value.confirm_password, {
    message: "Passwords do not match.",
    path: ["confirm_password"],
  });

export function parseVariantsFromForm(formData: FormData) {
  const skus = formData.getAll("variant_sku");
  const prices = formData.getAll("variant_price");
  const quantities = formData.getAll("variant_quantity");
  const options = formData.getAll("variant_options");

  const variants = skus.map((_, index) => ({
    sku: String(skus[index] ?? ""),
    price: String(prices[index] ?? ""),
    quantity: String(quantities[index] ?? ""),
    options: String(options[index] ?? ""),
  }));

  return variants;
}

export const loginFormSchema = formDataSchema(
  loginSchema.extend({ next: z.string().nullable() }),
  (formData) => ({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next"),
  }),
);

export const categoryCreateFormSchema = formDataSchema(
  categorySchema,
  (formData) => ({ name: formData.get("name") }),
);

export const categoryUpdateFormSchema = formDataSchema(
  categorySchema.extend({ categoryId: uuidSchema }),
  (formData) => ({
    categoryId: formData.get("categoryId"),
    name: formData.get("name"),
  }),
);

export const categoryDeleteFormSchema = formDataSchema(
  z.object({ categoryId: uuidSchema }),
  (formData) => ({ categoryId: formData.get("categoryId") }),
);

function simpleProductFormExtract(formData: FormData) {
  return {
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
  };
}

export const simpleProductCreateFormSchema = formDataSchema(
  simpleProductSchema,
  simpleProductFormExtract,
);

export const simpleProductUpdateFormSchema = formDataSchema(
  simpleProductSchema.extend({ productId: uuidSchema }),
  (formData) => ({
    ...simpleProductFormExtract(formData),
    productId: formData.get("productId"),
  }),
);

function structuredProductCreateExtract(formData: FormData) {
  return {
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    description: formData.get("description"),
    attributes: formData.get("attributes"),
    variants: formData.get("variants"),
  };
}

export const structuredProductCreateFormSchema = formDataSchema(
  structuredProductSchema,
  structuredProductCreateExtract,
);

export const structuredProductUpdateFormSchema = formDataSchema(
  structuredProductUpdateSchema,
  (formData) => ({
    productId: formData.get("productId"),
    name: formData.get("name"),
    description: formData.get("description"),
    attributes: formData.get("attributes"),
  }),
);

export const addVariantFormSchema = formDataSchema(
  variantSchema.extend({ productId: uuidSchema }),
  (formData) => ({
    productId: formData.get("productId"),
    sku: formData.get("sku"),
    options: formData.get("options"),
    price: formData.get("price"),
    quantity: formData.get("quantity"),
  }),
);

export const updateVariantFormSchema = formDataSchema(
  variantUpdateSchema,
  (formData) => ({
    productId: formData.get("productId"),
    variantId: formData.get("variantId"),
    price: formData.get("price"),
    quantity: formData.get("quantity"),
    is_active: formBoolean(formData.get("is_active")),
  }),
);

export const stockFormSchema = formDataSchema(stockSchema, (formData) => ({
  productId: formData.get("productId"),
  quantity: formData.get("quantity"),
}));

export const deleteProductFormSchema = formDataSchema(
  z.object({ productId: uuidSchema }),
  (formData) => ({ productId: formData.get("productId") }),
);

export const orderStatusFormSchema = formDataSchema(
  orderStatusUpdateSchema,
  (formData) => ({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
  }),
);

export const schemaCreateFormSchema = formDataSchema(
  schemaCreateSchema,
  (formData) => ({
    categoryId: formData.get("categoryId"),
    definition: formData.get("definition"),
  }),
);

export const schemaLifecycleFormSchema = formDataSchema(
  schemaLifecycleSchema,
  (formData) => ({
    categoryId: formData.get("categoryId"),
    version: formData.get("version"),
  }),
);

export const profileFormSchema = formDataSchema(
  profileSchema,
  (formData) => ({ name: formData.get("name") }),
);

export const passwordChangeFormSchema = formDataSchema(
  passwordChangeSchema,
  (formData) => ({
    current_password: formData.get("current_password"),
    new_password: formData.get("new_password"),
    confirm_password: formData.get("confirm_password"),
  }),
);
