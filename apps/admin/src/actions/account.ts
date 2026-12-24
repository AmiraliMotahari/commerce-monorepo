"use server";

import { revalidatePath } from "next/cache";

import {
  adminActionClient,
  returnServerError,
} from "@/lib/safe-action";
import {
  passwordChangeFormSchema,
  profileFormSchema,
} from "@/lib/api/schemas";
import { changePassword, updateProfile } from "@/lib/api/services";

export const updateProfileAction = adminActionClient
  .metadata({ actionName: "update-profile" })
  .inputSchema(profileFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await updateProfile(ctx.sessionKey, parsedInput);

    if (!result.success) {
      return returnServerError(result.error);
    }

    revalidatePath("/", "layout");
    revalidatePath("/account");

    return { message: "Profile updated." };
  });

export const changePasswordAction = adminActionClient
  .metadata({ actionName: "change-password" })
  .inputSchema(passwordChangeFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await changePassword(ctx.sessionKey, {
      current_password: parsedInput.current_password,
      new_password: parsedInput.new_password,
    });

    if (!result.success) {
      return returnServerError(result.error);
    }

    return { message: "Password changed." };
  });
