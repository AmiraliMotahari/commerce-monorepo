import "server-only";

import { createSafeActionClient, returnServerError } from "next-safe-action";
import { z } from "zod";

import { toPublicAppError } from "@shop/server/error";
import {
  normalizeWithAdapters,
  serverErrorAdapters,
} from "@shop/server/error/adapters/normalize.adapter";
import { appLogger } from "@shop/server/logger/app-logger";

import { requireAdmin } from "./auth/guard";

const metadataSchema = z.object({
  actionName: z.string().min(1),
});

export const actionClient = createSafeActionClient({
  defineMetadataSchema: () => metadataSchema,
  defaultValidationErrorsShape: "flattened",
  handleServerError(error) {
    const normalized = normalizeWithAdapters(error, serverErrorAdapters, {
      publicMessage: "Something went wrong. Try again.",
    });

    appLogger.error(normalized, "Admin action failed", {
      source: "admin-action",
    });

    return toPublicAppError(normalized);
  },
});

export const adminActionClient = actionClient.use(async ({ next }) => {
  const session = await requireAdmin();
  return next({ ctx: { sessionKey: session.sessionKey } });
});

export { returnServerError };
