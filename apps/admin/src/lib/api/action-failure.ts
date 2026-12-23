import "server-only";

import { redirect } from "next/navigation";

import { BackendRequestError } from "@shop/server/backend";
import { logger } from "@shop/server/logger";
import type { ActionState } from "../action-state";
import { clearAdminSession } from "../auth/session";

function normalizeFieldErrors(
  fieldErrors: Record<string, string[]> | undefined,
) {
  if (!fieldErrors) return undefined;

  return Object.fromEntries(
    Object.entries(fieldErrors).map(([key, messages]) => [
      key.charAt(0).toLowerCase() + key.slice(1),
      messages,
    ]),
  );
}

export async function actionFailure(
  error: unknown,
  fallbackMessage = "Something went wrong. Try again.",
): Promise<ActionState> {
  if (error instanceof BackendRequestError) {
    if (error.status === 401) {
      await clearAdminSession();
      redirect("/login?expired=1");
    }

    return {
      status: "error",
      message: error.message,
      fieldErrors: normalizeFieldErrors(error.fieldErrors),
    };
  }

  logger.error(error, "Admin action failed", {
    source: "admin-action",
  });

  return {
    status: "error",
    message: fallbackMessage,
  };
}
