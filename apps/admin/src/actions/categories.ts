"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/lib/action-state";
import { validationState } from "@/lib/action-state";
import { actionFailure } from "@/lib/api/action-failure";
import { categorySchema, uuidSchema } from "@/lib/api/schemas";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/lib/api/services";
import { requireAdmin } from "@/lib/auth/guard";

export async function createCategoryAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = categorySchema.safeParse({ name: formData.get("name") });

  if (!parsed.success) return validationState(parsed.error);

  try {
    await createCategory(session, parsed.data);
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/products");
  revalidatePath("/schemas");

  return { status: "success", message: "Category created." };
}

export async function updateCategoryAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const id = uuidSchema.safeParse(formData.get("categoryId"));
  const parsed = categorySchema.safeParse({ name: formData.get("name") });

  if (!id.success) return validationState(id.error);
  if (!parsed.success) return validationState(parsed.error);

  try {
    await updateCategory(session, id.data, parsed.data);
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/products");
  revalidatePath("/schemas");

  return { status: "success", message: "Category updated." };
}

export async function deleteCategoryAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const id = uuidSchema.safeParse(formData.get("categoryId"));

  if (!id.success) return validationState(id.error);

  try {
    await deleteCategory(session, id.data);
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/products");
  revalidatePath("/schemas");

  return { status: "success", message: "Category deleted." };
}
