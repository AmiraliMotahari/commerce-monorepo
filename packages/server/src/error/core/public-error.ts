import { normalizeError } from "./normalize-error";

import type { AppError } from "./app-error";
import type { AppErrorCode } from "./error-codes";

export type PublicAppError = {
  code: AppErrorCode;
  message: string;

  /**
   * Safe, user-facing field validation messages.
   */
  fieldErrors?: Record<string, string[]>;
};

/**
 * Converts an unknown exception into a safe, serializable error.
 *
 * Never exposes:
 * - diagnosticMessage
 * - details
 * - cause
 * - stack trace
 * - retry metadata
 */
export function toPublicAppError(error: unknown): PublicAppError {
  const appError: AppError = normalizeError(error);

  return {
    code: appError.code,
    message: appError.publicMessage,

    ...(appError.fieldErrors !== undefined
      ? {
          fieldErrors: Object.fromEntries(
            Object.entries(appError.fieldErrors).map(([field, messages]) => [
              field,
              [...messages],
            ]),
          ),
        }
      : {}),
  };
}
