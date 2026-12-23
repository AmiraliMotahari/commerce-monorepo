"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ActionState } from "@/lib/action-state";
import { validationState } from "@/lib/action-state";
import { actionFailure } from "@/lib/api/action-failure";
import {
  schemaCreateSchema,
  schemaLifecycleSchema,
} from "@/lib/api/schemas";
import {
  createCategorySchema,
  deprecateCategorySchema,
  publishCategorySchema,
} from "@/lib/api/services";
import { requireAdmin } from "@/lib/auth/guard";

export async function createSchemaAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = schemaCreateSchema.safeParse({
    categoryId: formData.get("categoryId"),
    definition: formData.get("definition"),
  });

  if (!parsed.success) return validationState(parsed.error);

  let version = 1;
  try {
    const created = await createCategorySchema(
      session,
      parsed.data.categoryId,
      parsed.data.definition,
    );
    version = created.version;
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/schemas");
  redirect(
    `/schemas?category=${encodeURIComponent(parsed.data.categoryId)}&version=${version}`,
  );
}

export async function publishSchemaAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = schemaLifecycleSchema.safeParse({
    categoryId: formData.get("categoryId"),
    version: formData.get("version"),
  });

  if (!parsed.success) return validationState(parsed.error);

  try {
    await publishCategorySchema(
      session,
      parsed.data.categoryId,
      parsed.data.version,
    );
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/schemas");
  return { status: "success", message: "Schema version published." };
}

export async function deprecateSchemaAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = schemaLifecycleSchema.safeParse({
    categoryId: formData.get("categoryId"),
    version: formData.get("version"),
  });

  if (!parsed.success) return validationState(parsed.error);

  try {
    await deprecateCategorySchema(
      session,
      parsed.data.categoryId,
      parsed.data.version,
    );
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/schemas");
  return { status: "success", message: "Schema version deprecated." };
}
