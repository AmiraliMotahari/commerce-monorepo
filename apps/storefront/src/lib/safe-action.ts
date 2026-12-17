import { z } from "zod";

import { createSafeActionClient } from "next-safe-action";
import { appLogger } from "@shop/server/logger/app-logger";
import { normalizeError } from "@shop/server/error";

type ServerActionError = {
  message: string;
  code: string;
};

export const actionClient = createSafeActionClient({
  defineMetadataSchema() {
    return z.object({
      actionName: z.string(),
    });
  },

  handleServerError(e, utils): ServerActionError {
    const { metadata } = utils;

    const normalizedError = normalizeError(e, {
      publicMessage: "Internal Error",
    });

    appLogger.error(normalizedError, "Server Action Failed", {
      source: "server-action",
      actionName: metadata.actionName,
      message: normalizedError.message,
    });

    return {
      message: normalizedError.publicMessage,
      code: normalizedError.code,
    };
  },
});
