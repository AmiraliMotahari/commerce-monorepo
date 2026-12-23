export type BackendMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE";

export type BackendErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "VALIDATION"
  | "RATE_LIMITED"
  | "UNAVAILABLE"
  | "NETWORK"
  | "UNKNOWN";

type BackendErrorOptions = {
  status?: number;
  code: BackendErrorCode;
  title?: string;
  detail?: string;
  fieldErrors?: Record<string, string[]>;
  cause?: unknown;
};

export class BackendRequestError extends Error {
  readonly status: number;
  readonly code: BackendErrorCode;
  readonly title?: string;
  readonly detail?: string;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(message: string, options: BackendErrorOptions) {
    super(message, { cause: options.cause });
    this.name = "BackendRequestError";
    this.status = options.status ?? 0;
    this.code = options.code;
    this.title = options.title;
    this.detail = options.detail;
    this.fieldErrors = options.fieldErrors;
  }
}

export function isBackendRequestError(
  error: unknown,
): error is BackendRequestError {
  return error instanceof BackendRequestError;
}

function codeForStatus(status: number): BackendErrorCode {
  if (status === 400 || status === 413 || status === 415) return "VALIDATION";
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 409) return "CONFLICT";
  if (status === 429) return "RATE_LIMITED";
  if (status >= 500) return "UNAVAILABLE";
  return "UNKNOWN";
}

function fallbackMessage(status: number) {
  switch (status) {
    case 400:
      return "Check the submitted values and try again.";
    case 401:
      return "Your session has expired. Sign in again.";
    case 403:
      return "This account does not have permission to perform that action.";
    case 404:
      return "The requested record was not found.";
    case 409:
      return "That change conflicts with existing data.";
    case 413:
      return "The uploaded file is too large.";
    case 429:
      return "The API is receiving too many requests. Try again shortly.";
    case 503:
      return "The service is temporarily unavailable. Try again shortly.";
    default:
      return status >= 500
        ? "The shop API is temporarily unavailable."
        : "The request could not be completed.";
  }
}

function parseFieldErrors(value: unknown): Record<string, string[]> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }

  const entries: Array<[string, string[]]> = [];

  for (const [key, messages] of Object.entries(value)) {
    if (Array.isArray(messages)) {
      const strings = messages.filter(
        (message): message is string => typeof message === "string",
      );
      if (strings.length) entries.push([key, strings]);
    } else if (typeof messages === "string") {
      entries.push([key, [messages]]);
    }
  }

  return entries.length ? Object.fromEntries(entries) : undefined;
}

export function backendErrorFromResponse(
  status: number,
  body: unknown,
): BackendRequestError {
  const problem =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : undefined;

  const title =
    typeof problem?.title === "string" ? problem.title : undefined;
  const detail =
    typeof problem?.detail === "string" ? problem.detail : undefined;
  const fieldErrors = parseFieldErrors(problem?.errors);

  const message =
    detail ||
    (status === 401 ? fallbackMessage(status) : title) ||
    fallbackMessage(status);

  return new BackendRequestError(message, {
    status,
    code: codeForStatus(status),
    title,
    detail,
    fieldErrors,
  });
}
