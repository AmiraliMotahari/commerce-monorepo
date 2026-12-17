export const appErrorCodes = {
  // Input and validation
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_INPUT: "INVALID_INPUT",

  // Identity and permissions
  UNAUTHENTICATED: "UNAUTHENTICATED",
  FORBIDDEN: "FORBIDDEN",

  // Resource and business state
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",

  // Operational conditions
  RATE_LIMITED: "RATE_LIMITED",
  CANCELLED: "CANCELLED",
  TIMEOUT: "TIMEOUT",
  NETWORK_ERROR: "NETWORK_ERROR",
  DEPENDENCY_ERROR: "DEPENDENCY_ERROR",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  REQUEST_REJECTED: "REQUEST_REJECTED",

  // Unexpected failures
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type AppErrorCode = (typeof appErrorCodes)[keyof typeof appErrorCodes];

export const defaultAppErrorMessages = {
  VALIDATION_ERROR: "Please check the provided values.",
  INVALID_INPUT: "The provided input is invalid.",

  UNAUTHENTICATED: "Authentication is required.",
  FORBIDDEN: "You don't have permission to perform this action.",

  NOT_FOUND: "The requested resource was not found.",
  CONFLICT: "The operation conflicts with the current state.",

  RATE_LIMITED: "Too many requests. Please try again later.",
  CANCELLED: "The operation was cancelled.",
  TIMEOUT: "The operation timed out. Please try again.",
  NETWORK_ERROR: "A network error occurred. Please try again.",
  DEPENDENCY_ERROR: "A required operation could not be completed.",
  SERVICE_UNAVAILABLE: "The service is temporarily unavailable.",
  REQUEST_REJECTED: "The operation could not be completed.",

  INTERNAL_ERROR: "An unexpected error occurred. Please try again.",
} satisfies Record<AppErrorCode, string>;
