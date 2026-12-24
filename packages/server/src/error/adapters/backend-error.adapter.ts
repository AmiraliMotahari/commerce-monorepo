import { BackendRequestError } from "../../backend/errors";
import { AppError, type AppErrorCode } from "../core";

import { findInErrorChain } from "./shared/error-chain";

function appErrorCode(error: BackendRequestError): AppErrorCode {
  switch (error.code) {
    case "VALIDATION":
      return "VALIDATION_ERROR";
    case "UNAUTHORIZED":
      return "UNAUTHENTICATED";
    case "FORBIDDEN":
      return "FORBIDDEN";
    case "NOT_FOUND":
      return "NOT_FOUND";
    case "CONFLICT":
      return "CONFLICT";
    case "RATE_LIMITED":
      return "RATE_LIMITED";
    case "UNAVAILABLE":
      return error.status === 503
        ? "SERVICE_UNAVAILABLE"
        : "DEPENDENCY_ERROR";
    case "NETWORK":
      return "NETWORK_ERROR";
    case "UNKNOWN":
      return error.status >= 500 ? "DEPENDENCY_ERROR" : "REQUEST_REJECTED";
  }
}

export function fromBackendRequestError(error: unknown): AppError | undefined {
  const backendError = findInErrorChain(
    error,
    (value): value is BackendRequestError =>
      value instanceof BackendRequestError,
  );

  if (!backendError) return undefined;

  const code = appErrorCode(backendError);

  return new AppError({
    code,
    publicMessage: backendError.message,
    diagnosticMessage: backendError.status
      ? `Backend request failed with HTTP ${backendError.status} (${backendError.code}).`
      : `Backend request failed (${backendError.code}).`,
    ...(backendError.fieldErrors
      ? { fieldErrors: backendError.fieldErrors }
      : {}),
    cause: backendError,
  });
}
