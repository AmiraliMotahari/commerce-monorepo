import "server-only";

import pino, { DestinationStream } from "pino";

import { AppError } from "../error/core/app-error";

const DEFAULT_SERVICE_NAME =
  process.env.NEXT_PUBLIC_APP_NAME ?? process.env.SITE_NAME ?? "App";

const MAX_CAUSE_DEPTH = 5;

export type CreateLoggerOptions = {
  level?: string;
  service?: string;
  env?: string;
  destination?: DestinationStream;
};

type SerializedError = {
  type: string;
  message?: string;
  stack?: string;
  code?: string;
  diagnosticMessage?: string;
  retry?: AppError["retry"];
  cause?: SerializedError;
  circularCause?: true;
};

function serializeErrorValue(
  error: unknown,
  depth = 0,
  visited = new WeakSet<object>(),
): SerializedError {
  if (!(error instanceof Error)) {
    return {
      type: typeof error,
      message: "A non-Error value was thrown.",
    };
  }

  if (visited.has(error)) {
    return {
      type: error.name,
      circularCause: true,
    };
  }

  visited.add(error);

  const serialized: SerializedError = {
    type: error.name || "Error",
    message: error.message,
    ...(error.stack ? { stack: error.stack } : {}),
  };

  if (error instanceof AppError) {
    serialized.code = error.code;

    if (error.diagnosticMessage) {
      serialized.diagnosticMessage = error.diagnosticMessage;
    }

    if (error.retry) {
      serialized.retry = error.retry;
    }
  }

  if (depth >= MAX_CAUSE_DEPTH) {
    return serialized;
  }

  const cause = error.cause;

  if (cause !== undefined) {
    serialized.cause = serializeErrorValue(cause, depth + 1, visited);
  }

  return serialized;
}

/**
 * Pino serializers must never throw.
 *
 * Unknown values are represented by their type rather
 * than serialized directly, preventing accidental leakage.
 */
function serializeError(error: unknown): SerializedError {
  try {
    return serializeErrorValue(error);
  } catch {
    return {
      type: "Error",
      message: "Error serialization failed.",
    };
  }
}

export function createLogger(options: CreateLoggerOptions = {}) {
  const {
    level = process.env.LOG_LEVEL || "info",
    service = DEFAULT_SERVICE_NAME,
    env = process.env.NODE_ENV,
    destination,
  } = options;

  return pino(
    {
      level,

      base: {
        service,
        env,
      },

      timestamp: pino.stdTimeFunctions.isoTime,

      redact: {
        paths: [
          // Credentials
          "password",
          "*.password",
          "token",
          "*.token",
          "accessToken",
          "*.accessToken",
          "refreshToken",
          "*.refreshToken",
          "clientSecret",
          "*.clientSecret",
          "apiKey",
          "*.apiKey",
          "*.secret",

          // Authorization
          "authorization",
          "Authorization",
          "*.authorization",
          "*.Authorization",

          // Cookies
          "cookie",
          "Cookie",
          "*.cookie",
          "*.Cookie",
          "set-cookie",
          "*.set-cookie",

          // Common request locations
          "headers.authorization",
          "headers.Authorization",
          "headers.cookie",
          "headers.Cookie",

          "req.headers.authorization",
          "req.headers.Authorization",
          "req.headers.cookie",
          "req.headers.Cookie",

          "request.headers.authorization",
          "request.headers.Authorization",
          "request.headers.cookie",
          "request.headers.Cookie",

          "config.headers.authorization",
          "config.headers.Authorization",

          "response.config.headers.authorization",
          "response.config.headers.Authorization",

          // API keys in headers
          'headers["x-api-key"]',
          'req.headers["x-api-key"]',
          'request.headers["x-api-key"]',
        ],

        censor: "[REDACTED]",
      },

      serializers: {
        err: serializeError,
      },
    },
    destination,
  );
}

export const logger = createLogger();
