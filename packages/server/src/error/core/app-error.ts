import { defaultAppErrorMessages, type AppErrorCode } from "./error-codes";

export type FieldErrors = Readonly<Record<string, readonly string[]>>;

export type RetryMetadata = {
  /**
   * Indicates whether retrying may be appropriate.
   *
   * This is a hint, not an instruction to retry automatically.
   */
  retryable: boolean;

  /**
   * Suggested delay before retrying, in milliseconds.
   */
  retryAfterMs?: number;
};

export type AppErrorOptions = {
  code: AppErrorCode;

  /**
   * Safe, user-facing message.
   */
  publicMessage?: string;

  /**
   * Internal diagnostic message.
   *
   * Never expose this directly to clients.
   */
  diagnosticMessage?: string;

  /**
   * Original exception.
   */
  cause?: unknown;

  /**
   * Internal diagnostic metadata.
   *
   * Never include this in public responses.
   */
  details?: unknown;

  /**
   * Safe, user-facing validation errors.
   *
   * Only include messages that are appropriate to show users.
   */
  fieldErrors?: FieldErrors;

  /**
   * Optional retry metadata.
   */
  retry?: RetryMetadata;
};

function cloneFieldErrors(fieldErrors: FieldErrors): FieldErrors {
  return Object.freeze(
    Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [
        field,
        Object.freeze([...messages]),
      ]),
    ),
  );
}

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly publicMessage: string;

  readonly diagnosticMessage?: string;
  readonly details?: unknown;

  readonly fieldErrors?: FieldErrors;
  readonly retry?: RetryMetadata;

  constructor(options: AppErrorOptions) {
    const publicMessage =
      options.publicMessage ?? defaultAppErrorMessages[options.code];

    super(publicMessage);

    this.name = "AppError";

    // Preserve instanceof behavior in older JS targets.
    Object.setPrototypeOf(this, new.target.prototype);

    this.code = options.code;
    this.publicMessage = publicMessage;

    if (options.diagnosticMessage !== undefined) {
      this.diagnosticMessage = options.diagnosticMessage;
    }

    if (options.details !== undefined) {
      this.details = options.details;
    }

    if (options.fieldErrors !== undefined) {
      this.fieldErrors = cloneFieldErrors(options.fieldErrors);
    }

    if (options.retry !== undefined) {
      this.retry = Object.freeze({ ...options.retry });
    }

    if (options.cause !== undefined) {
      Object.defineProperty(this, "cause", {
        value: options.cause,
        configurable: true,
        writable: true,
      });
    }
  }
}
