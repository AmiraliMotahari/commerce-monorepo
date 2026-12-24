"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  adminActionClient,
  returnServerError,
} from "@/lib/safe-action";
import {
  productListRevalidatePaths,
  productRevalidatePaths,
} from "@/lib/api/revalidate";
import {
  addVariantFormSchema,
  deleteProductFormSchema,
  simpleProductCreateFormSchema,
  simpleProductUpdateFormSchema,
  stockFormSchema,
  structuredProductCreateFormSchema,
  structuredProductUpdateFormSchema,
  updateVariantFormSchema,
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

export const createProductAction = adminActionClient
  .metadata({ actionName: "create-product" })
  .inputSchema(simpleProductCreateFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await createProduct(ctx.sessionKey, parsedInput);

    if (!result.success) {
      return returnServerError(result.error);
    }

    productListRevalidatePaths();
    redirect(`/products/${result.data.id}`);
  });

export const createStructuredProductAction = adminActionClient
  .metadata({ actionName: "create-structured-product" })
  .inputSchema(structuredProductCreateFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await createStructuredProduct(ctx.sessionKey, parsedInput);

    if (!result.success) {
      return returnServerError(result.error);
    }

    productListRevalidatePaths();
    redirect(`/products/${result.data.id}`);
  });

export const updateProductAction = adminActionClient
  .metadata({ actionName: "update-product" })
  .inputSchema(simpleProductUpdateFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const { productId, ...input } = parsedInput;
    const result = await updateProduct(ctx.sessionKey, productId, input);

    if (!result.success) {
      return returnServerError(result.error);
    }

    productRevalidatePaths(productId);
    return { message: "Product details saved." };
  });

export const updateStructuredProductAction = adminActionClient
  .metadata({ actionName: "update-structured-product" })
  .inputSchema(structuredProductUpdateFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const { productId, ...input } = parsedInput;
    const result = await updateStructuredProduct(
      ctx.sessionKey,
      productId,
      input,
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    productRevalidatePaths(productId);
    return { message: "Structured product saved." };
  });

export const addVariantAction = adminActionClient
  .metadata({ actionName: "add-variant" })
  .inputSchema(addVariantFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const { productId, ...input } = parsedInput;
    const result = await addProductVariant(ctx.sessionKey, productId, input);

    if (!result.success) {
      return returnServerError(result.error);
    }

    productRevalidatePaths(productId);
    return { message: "Variant added." };
  });

export const updateVariantAction = adminActionClient
  .metadata({ actionName: "update-variant" })
  .inputSchema(updateVariantFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const { productId, variantId, ...input } = parsedInput;
    const result = await updateProductVariant(
      ctx.sessionKey,
      productId,
      variantId,
      input,
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    productRevalidatePaths(productId);
    return { message: "Variant updated." };
  });

export const setStockAction = adminActionClient
  .metadata({ actionName: "set-stock" })
  .inputSchema(stockFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await setProductStock(
      ctx.sessionKey,
      parsedInput.productId,
      parsedInput.quantity,
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    productRevalidatePaths(parsedInput.productId);
    return { message: "Stock updated." };
  });

export const deleteProductAction = adminActionClient
  .metadata({ actionName: "delete-product" })
  .inputSchema(deleteProductFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await deleteProduct(ctx.sessionKey, parsedInput.productId);

    if (!result.success) {
      return returnServerError(result.error);
    }

    productListRevalidatePaths();
    revalidatePath(`/products/${parsedInput.productId}`);
    redirect("/products");
  });
