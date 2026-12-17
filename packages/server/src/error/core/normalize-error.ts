import { AppError, AppErrorOptions } from "./app-error";
import type { AppErrorCode } from "./error-codes";

const MAX_CAUSE_DEPTH = 8;

type NormalizeErrorOptions = {
  /**
   * Optional safe message for unexpected errors.
   */
  publicMessage?: string;
};

type ErrorRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ErrorRecord {
  return typeof value === "object" && value !== null;
}

/**
 * Safely traverses an error's cause chain.
 *
 * - Limits traversal depth.
 * - Prevents circular references.
 * - Never inspects error messages.
 */
function* walkErrorChain(error: unknown): Generator<ErrorRecord> {
  const visited = new Set<object>();

  let current: unknown = error;

  for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth += 1) {
    if (!isRecord(current) || visited.has(current)) {
      return;
    }

    visited.add(current);

    yield current;

    current = current.cause;
  }
}

/**
 * Detects standard AbortError exceptions.
 *
 * Does not depend on a specific HTTP or networking library.
 */
function isAbortError(error: unknown): boolean {
  for (const current of walkErrorChain(error)) {
    if (current.name === "AbortError") {
      return true;
    }
  }

  return false;
}

/**
 * Converts unknown exceptions into AppError.
 *
 * Existing AppErrors are preserved.
 * Unknown failures become INTERNAL_ERROR.
 * Standard cancellation errors become CANCELLED.
 */
export function normalizeError(
  error: unknown,
  options: NormalizeErrorOptions = {},
): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (isAbortError(error)) {
    return new AppError({
      code: "CANCELLED",
      publicMessage: options.publicMessage,
      diagnosticMessage: "Operation was cancelled.",
      cause: error,
    });
  }

  return new AppError({
    code: "INTERNAL_ERROR",
    publicMessage: options.publicMessage,
    diagnosticMessage: "An unexpected application error occurred.",
    cause: error,
  });
}

/**
 * Type guard for AppError.
 */
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

/**
 * Creates a typed application error.
 *
 * Useful when the caller already knows the error category.
 */
export function createAppError(
  code: AppErrorCode,
  options: Omit<AppErrorOptions, "code"> = {},
): AppError {
  return new AppError({
    ...options,
    code,
  });
}

