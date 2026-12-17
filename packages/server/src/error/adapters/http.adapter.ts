import { AppError } from "../core/app-error";

type HttpErrorInput = {
  status: number;
  body?: unknown;
  headers?: unknown;
  cause?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readHeader(headers: unknown, name: string): string | undefined {
  if (!isRecord(headers)) {
    return undefined;
  }

  const get = headers.get;

  if (typeof get === "function") {
    const value = get.call(headers, name);

    return typeof value === "string" ? value : undefined;
  }

  const key = Object.keys(headers).find(
    (key) => key.toLowerCase() === name.toLowerCase(),
  );

  if (!key) {
    return undefined;
  }

  const value = headers[key];

  return typeof value === "string" ? value : undefined;
}

/**
 * Supports both delta-seconds and HTTP-date formats.
 */
export function parseRetryAfter(
  value: string | undefined,
  now = Date.now(),
): number | undefined {
  if (!value) {
    return undefined;
  }

  if (/^\d+(?:\.\d+)?$/.test(value)) {
    return Math.max(0, Math.ceil(Number(value) * 1000));
  }

  const date = Date.parse(value);

  if (Number.isNaN(date)) {
    return undefined;
  }

  return Math.max(0, date - now);
}

function getHttpErrorCode(status: number) {
  switch (status) {
    case 400:
    case 422:
      return "INVALID_INPUT";

    case 401:
      return "UNAUTHENTICATED";

    case 403:
      return "FORBIDDEN";

    case 404:
      return "NOT_FOUND";

    case 409:
      return "CONFLICT";

    case 408:
      return "TIMEOUT";

    case 429:
      return "RATE_LIMITED";

    case 502:
    case 503:
    case 504:
      return "SERVICE_UNAVAILABLE";

    default:
      if (status >= 400 && status < 500) {
        return "REQUEST_REJECTED";
      }

      if (status >= 500) {
        return "DEPENDENCY_ERROR";
      }

      return "DEPENDENCY_ERROR";
  }
}

const RETRYABLE_STATUSES = new Set([408, 429, 502, 503, 504]);

/**
 * Normalizes an unsuccessful HTTP response.
 *
 * The response body is treated as untrusted input.
 * Only recognized ProblemDetails fields are inspected.
 */
export function fromHttpError(input: HttpErrorInput): AppError {
  const { status, body, headers, cause } = input;

  const problem = isRecord(body) ? body : undefined;

  const problemType =
    typeof problem?.type === "string" ? problem.type : undefined;

  const problemTitle =
    typeof problem?.title === "string" ? problem.title : undefined;

  const problemDetail =
    typeof problem?.detail === "string" ? problem.detail : undefined;

  const problemInstance =
    typeof problem?.instance === "string" ? problem.instance : undefined;

  const problemStatus =
    typeof problem?.status === "number" ? problem.status : undefined;

  const code = getHttpErrorCode(status);

  const retryAfterMs = parseRetryAfter(readHeader(headers, "retry-after"));

  const retry = RETRYABLE_STATUSES.has(status)
    ? {
        retryable: true,
        ...(retryAfterMs === undefined ? {} : { retryAfterMs }),
      }
    : undefined;

  return new AppError({
    code,
    diagnosticMessage:
      problemDetail ??
      problemTitle ??
      `External service returned HTTP ${status}.`,

    details: {
      httpStatus: status,
      ...(problemType !== undefined ? { problemType } : {}),
      ...(problemTitle !== undefined ? { problemTitle } : {}),
      ...(problemInstance !== undefined ? { problemInstance } : {}),
      ...(problemStatus !== undefined
        ? { problemBodyStatus: problemStatus }
        : {}),
    },

    ...(cause === undefined ? {} : { cause }),
    ...(retry === undefined ? {} : { retry }),
  });
}
