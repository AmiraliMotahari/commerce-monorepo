"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { validationState } from "@/lib/action-state";
import { actionFailure } from "@/lib/api/action-failure";
import {
  productListRevalidatePaths,
  productRevalidatePaths,
} from "@/lib/api/revalidate";
import {
  simpleProductSchema,
  stockSchema,
  structuredProductSchema,
  structuredProductUpdateSchema,
  uuidSchema,
  variantSchema,
  variantUpdateSchema,
} from "@/lib/api/schemas";
import {
  addProductVariant,
  createProduct,
  createStructuredProduct,
  deleteProduct,
  setProductStock,
  updateProduct,
  updateProductVariant,
  updateStructuredProduct,
} from "@/lib/api/services";
import { requireAdmin } from "@/lib/auth/guard";

function booleanFromForm(value: FormDataEntryValue | null) {
  return value === "on" || value === "true" || value === "1";
}

export async function createProductAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = simpleProductSchema.safeParse({
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
  });

  if (!parsed.success) return validationState(parsed.error);

  let productId = "";
  try {
    const product = await createProduct(session, parsed.data);
    productId = product.id;
  } catch (error) {
    return actionFailure(error);
  }

  productListRevalidatePaths();
  redirect(`/products/${productId}`);
}

export async function createStructuredProductAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = structuredProductSchema.safeParse({
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    description: formData.get("description"),
    attributes: formData.get("attributes"),
    variants: formData.get("variants"),
  });

  if (!parsed.success) return validationState(parsed.error);

  let productId = "";
  try {
    const product = await createStructuredProduct(session, parsed.data);
    productId = product.id;
  } catch (error) {
    return actionFailure(error);
  }

  productListRevalidatePaths();
  redirect(`/products/${productId}`);
}

export async function updateProductAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const productId = uuidSchema.safeParse(formData.get("productId"));
  const parsed = simpleProductSchema.safeParse({
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
  });

  if (!productId.success) return validationState(productId.error);
  if (!parsed.success) return validationState(parsed.error);

  try {
    await updateProduct(session, productId.data, parsed.data);
  } catch (error) {
    return actionFailure(error);
  }

  productRevalidatePaths(productId.data);
  return { status: "success", message: "Product details saved." };
}

export async function updateStructuredProductAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const productId = uuidSchema.safeParse(formData.get("productId"));
  const parsed = structuredProductUpdateSchema.safeParse({
    productId: formData.get("productId"),
    name: formData.get("name"),
    description: formData.get("description"),
    attributes: formData.get("attributes"),
  });

  if (!productId.success) return validationState(productId.error);
  if (!parsed.success) return validationState(parsed.error);

  try {
    await updateStructuredProduct(session, productId.data, {
      name: parsed.data.name,
      description: parsed.data.description,
      attributes: parsed.data.attributes,
    });
  } catch (error) {
    return actionFailure(error);
  }

  productRevalidatePaths(productId.data);
  return { status: "success", message: "Structured product saved." };
}

export async function addVariantAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const productId = uuidSchema.safeParse(formData.get("productId"));
  const parsed = variantSchema.safeParse({
    sku: formData.get("sku"),
    options: formData.get("options"),
    price: formData.get("price"),
    quantity: formData.get("quantity"),
  });

  if (!productId.success) return validationState(productId.error);
  if (!parsed.success) return validationState(parsed.error);

  try {
    await addProductVariant(session, productId.data, parsed.data);
  } catch (error) {
    return actionFailure(error);
  }

  productRevalidatePaths(productId.data);
  return { status: "success", message: "Variant added." };
}

export async function updateVariantAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = variantUpdateSchema.safeParse({
    productId: formData.get("productId"),
    variantId: formData.get("variantId"),
    price: formData.get("price"),
    quantity: formData.get("quantity"),
    is_active: booleanFromForm(formData.get("is_active")),
  });

  if (!parsed.success) return validationState(parsed.error);

  try {
    await updateProductVariant(
      session,
      parsed.data.productId,
      parsed.data.variantId,
      {
        price: parsed.data.price,
        quantity: parsed.data.quantity,
        is_active: parsed.data.is_active,
      },
    );
  } catch (error) {
    return actionFailure(error);
  }

  productRevalidatePaths(parsed.data.productId);
  return { status: "success", message: "Variant updated." };
}

export async function setStockAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = stockSchema.safeParse({
    productId: formData.get("productId"),
    quantity: formData.get("quantity"),
  });

  if (!parsed.success) return validationState(parsed.error);

  try {
    await setProductStock(session, parsed.data.productId, parsed.data.quantity);
  } catch (error) {
    return actionFailure(error);
  }

  productRevalidatePaths(parsed.data.productId);
  return { status: "success", message: "Stock updated." };
}

export async function deleteProductAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const productId = uuidSchema.safeParse(formData.get("productId"));

  if (!productId.success) return validationState(productId.error);

  try {
    await deleteProduct(session, productId.data);
  } catch (error) {
    return actionFailure(error);
  }

  productListRevalidatePaths();
  revalidatePath(`/products/${productId.data}`);
  redirect("/products");
}
