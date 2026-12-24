"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { actionClient, returnServerError } from "@/lib/safe-action";
import { loginFormSchema } from "@/lib/api/schemas";
import { loginAdmin, logoutAdmin } from "@/lib/api/services";
import { safeNextPath } from "@/lib/auth/redirect";
import {
  clearAdminSession,
  readAdminSession,
  writeAdminSession,
} from "@/lib/auth/session";

export const loginAction = actionClient
  .metadata({ actionName: "login" })
  .inputSchema(loginFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput }) => {
    await clearAdminSession();

    const result = await loginAdmin({
      email: parsedInput.email,
      password: parsedInput.password,
    });

    if (!result.success) {
      if (
        result.errorCode === "UNAUTHENTICATED" ||
        result.errorCode === "VALIDATION_ERROR"
      ) {
        return returnServerError({
          code: result.errorCode,
          message: "Email or password is incorrect.",
        });
      }

      if (result.errorCode === "RATE_LIMITED") {
        return returnServerError({
          code: result.errorCode,
          message: "Too many sign-in attempts. Wait a moment and try again.",
        });
      }

      return returnServerError(result.error);
    }

    await writeAdminSession(result.data.sessionKey);
    redirect(safeNextPath(parsedInput.next));
  });

export const logoutAction = actionClient
  .metadata({ actionName: "logout" })
  .inputSchema(z.instanceof(FormData))
  .stateAction<{ message: string }>(async () => {
    const session = await readAdminSession();
    await logoutAdmin(session?.sessionKey);
    await clearAdminSession();
    redirect("/login");
  });
