import { AppError } from "../core/app-error";
import { findInErrorChain } from "./shared/error-chain";
import { fromHttpError } from "./http.adapter";

export type ExternalBackendFailureKind = "http" | "result" | "invalid-response";

type ExternalBackendFailureOptions = {
  provider: string;
  kind: ExternalBackendFailureKind;
  status?: number;
  body?: unknown;
  headers?: unknown;
  cause?: unknown;
};

/**
 * An exception raised by an external API integration.
 *
 * This is not an AppError.
 * It must be translated by fromExternalBackendError().
 */
export class ExternalBackendFailure extends Error {
  readonly provider: string;
  readonly kind: ExternalBackendFailureKind;
  readonly status?: number;
  readonly body?: unknown;
  readonly headers?: unknown;

  constructor(options: ExternalBackendFailureOptions) {
    super(`${options.provider} request failed.`);

    this.name = "ExternalBackendFailure";

    Object.setPrototypeOf(this, new.target.prototype);

    this.provider = options.provider;
    this.kind = options.kind;

    if (options.status !== undefined) {
      this.status = options.status;
    }

    if (options.body !== undefined) {
      this.body = options.body;
    }

    if (options.headers !== undefined) {
      this.headers = options.headers;
    }

    if (options.cause !== undefined) {
      Object.defineProperty(this, "cause", {
        value: options.cause,
        configurable: true,
      });
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Handles exceptions originating from external APIs.
 *
 * Returns undefined when the exception does not belong
 * to this adapter.
 */
export function fromExternalBackendError(error: unknown): AppError | undefined {
  const failure = findInErrorChain(
    error,
    (value): value is ExternalBackendFailure =>
      value instanceof ExternalBackendFailure,
  );

  if (!failure) {
    return undefined;
  }

  if (failure.kind === "http") {
    return fromHttpError({
      status: failure.status ?? 500,
      body: failure.body,
      headers: failure.headers,
      cause: failure,
    });
  }

  if (failure.kind === "result") {
    const errorMessage = isRecord(failure.body)
      ? failure.body.errorMessage
      : undefined;

    return new AppError({
      code: "REQUEST_REJECTED",
      publicMessage: "The operation could not be completed.",
      diagnosticMessage: `${failure.provider} returned isSuccess=false.`,
      details: {
        provider: failure.provider,
        ...(typeof failure.status === "number"
          ? { status: failure.status }
          : {}),
        ...(typeof errorMessage === "string"
          ? { backendMessage: errorMessage }
          : {}),
      },
      cause: failure,
    });
  }

  return new AppError({
    code: "DEPENDENCY_ERROR",
    publicMessage: "The external service returned an invalid response.",
    diagnosticMessage: `${failure.provider} returned an unexpected response.`,
    details: {
      provider: failure.provider,
      status: failure.status,
    },
    cause: failure,
  });
}
