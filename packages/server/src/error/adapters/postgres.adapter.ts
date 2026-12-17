import { AppError } from "../core/app-error";

import { findInErrorChain } from "./shared/error-chain";

type DatabaseError = {
  code?: string;
};

function isDatabaseError(value: unknown): value is DatabaseError {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as DatabaseError).code === "string"
  );
}

export function fromPostgresError(error: unknown): AppError | undefined {
  const databaseError = findInErrorChain(error, isDatabaseError);

  if (!databaseError?.code) {
    return undefined;
  }

  const code = databaseError.code;

  // Unique violation or foreign-key violation.
  if (code === "23505" || code === "23503") {
    return new AppError({
      code: "CONFLICT",
      diagnosticMessage: `PostgreSQL constraint violation (${code}).`,
      details: {
        databaseCode: code,
      },
      cause: error,
    });
  }

  // Serialization failure or deadlock.
  if (code === "40001" || code === "40P01") {
    return new AppError({
      code: "DEPENDENCY_ERROR",
      diagnosticMessage: `PostgreSQL transaction failure (${code}).`,
      details: {
        databaseCode: code,
      },
      retry: {
        retryable: true,
      },
      cause: error,
    });
  }

  // Connection exception class (08xxx).
  if (code.startsWith("08")) {
    return new AppError({
      code: "SERVICE_UNAVAILABLE",
      diagnosticMessage: `PostgreSQL connection failure (${code}).`,
      details: {
        databaseCode: code,
      },
      retry: {
        retryable: true,
      },
      cause: error,
    });
  }

  return undefined;
}
