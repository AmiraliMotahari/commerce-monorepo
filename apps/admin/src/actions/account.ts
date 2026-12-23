"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/lib/action-state";
import { validationState } from "@/lib/action-state";
import { actionFailure } from "@/lib/api/action-failure";
import {
  passwordChangeSchema,
  profileSchema,
} from "@/lib/api/schemas";
import { changePassword, updateProfile } from "@/lib/api/services";
import { requireAdmin } from "@/lib/auth/guard";
import {
  readAdminSession,
  writeAdminSession,
} from "@/lib/auth/session";

export async function updateProfileAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = profileSchema.safeParse({ name: formData.get("name") });

  if (!parsed.success) return validationState(parsed.error);

  try {
    await updateProfile(session, parsed.data);
  } catch (error) {
    return actionFailure(error);
  }

  const refreshed = await readAdminSession();
  if (refreshed) {
    await writeAdminSession({
      ...refreshed,
      user: { ...refreshed.user, name: parsed.data.name },
    });
  }

  revalidatePath("/", "layout");
  revalidatePath("/account");

  return { status: "success", message: "Profile updated." };
}

export async function changePasswordAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = passwordChangeSchema.safeParse({
    current_password: formData.get("current_password"),
    new_password: formData.get("new_password"),
    confirm_password: formData.get("confirm_password"),
  });

  if (!parsed.success) return validationState(parsed.error);

  try {
    await changePassword(session, {
      current_password: parsed.data.current_password,
      new_password: parsed.data.new_password,
    });
  } catch (error) {
    return actionFailure(error);
  }

  return { status: "success", message: "Password changed." };
}
