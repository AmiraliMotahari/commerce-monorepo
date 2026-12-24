"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  adminActionClient,
  returnServerError,
} from "@/lib/safe-action";
import {
  categorySchemaLookupSchema,
  schemaCreateFormSchema,
  schemaLifecycleFormSchema,
} from "@/lib/api/schemas";
import {
  createCategorySchema,
  deprecateCategorySchema,
  getCurrentCategorySchema,
  publishCategorySchema,
} from "@/lib/api/services";

export const loadCategorySchemaAction = adminActionClient
  .metadata({ actionName: "load-category-schema" })
  .inputSchema(categorySchemaLookupSchema)
  .action(async ({ parsedInput, ctx }) => {
    const result = await getCurrentCategorySchema(
      ctx.sessionKey,
      parsedInput.categoryId,
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    return result.data;
  });

export const createSchemaAction = adminActionClient
  .metadata({ actionName: "create-schema" })
  .inputSchema(schemaCreateFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await createCategorySchema(
      ctx.sessionKey,
      parsedInput.categoryId,
      parsedInput.definition,
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    revalidatePath("/schemas");
    redirect(
      `/schemas?category=${encodeURIComponent(parsedInput.categoryId)}&version=${result.data.version}`,
    );
  });

export const publishSchemaAction = adminActionClient
  .metadata({ actionName: "publish-schema" })
  .inputSchema(schemaLifecycleFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await publishCategorySchema(
      ctx.sessionKey,
      parsedInput.categoryId,
      parsedInput.version,
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    revalidatePath("/schemas");
    return { message: "Schema version published." };
  });

export const deprecateSchemaAction = adminActionClient
  .metadata({ actionName: "deprecate-schema" })
  .inputSchema(schemaLifecycleFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await deprecateCategorySchema(
      ctx.sessionKey,
      parsedInput.categoryId,
      parsedInput.version,
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    revalidatePath("/schemas");
    return { message: "Schema version deprecated." };
  });
