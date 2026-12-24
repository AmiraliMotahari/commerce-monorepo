"use server";

import { revalidatePath } from "next/cache";

import {
  adminActionClient,
  returnServerError,
} from "@/lib/safe-action";
import {
  categoryCreateFormSchema,
  categoryDeleteFormSchema,
  categoryUpdateFormSchema,
} from "@/lib/api/schemas";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/lib/api/services";

function revalidateCategoryPaths() {
  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/products");
  revalidatePath("/schemas");
}

export const createCategoryAction = adminActionClient
  .metadata({ actionName: "create-category" })
  .inputSchema(categoryCreateFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await createCategory(ctx.sessionKey, parsedInput);

    if (!result.success) {
      return returnServerError(result.error);
    }

    revalidateCategoryPaths();
    return { message: "Category created." };
  });

export const updateCategoryAction = adminActionClient
  .metadata({ actionName: "update-category" })
  .inputSchema(categoryUpdateFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await updateCategory(
      ctx.sessionKey,
      parsedInput.categoryId,
      { name: parsedInput.name },
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    revalidateCategoryPaths();
    return { message: "Category updated." };
  });

export const deleteCategoryAction = adminActionClient
  .metadata({ actionName: "delete-category" })
  .inputSchema(categoryDeleteFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await deleteCategory(ctx.sessionKey, parsedInput.categoryId);

    if (!result.success) {
      return returnServerError(result.error);
    }

    revalidateCategoryPaths();
    return { message: "Category deleted." };
  });
