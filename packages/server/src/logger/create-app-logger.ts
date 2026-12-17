import "server-only";

import type { Logger } from "pino";

import { createLogger, CreateLoggerOptions, logger } from "./index";

export type LogMeta = Record<string, unknown>;

export type AppLogger = {
  debug(message: string, meta?: LogMeta): void;
  info(message: string, meta?: LogMeta): void;
  warn(message: string, meta?: LogMeta): void;

  error(error: unknown, message?: string, meta?: LogMeta): void;

  child(context: LogMeta): AppLogger;
};

function wrapLogger(instance: Logger): AppLogger {
  return {
    debug(message, meta) {
      instance.debug(meta ?? {}, message);
    },

    info(message, meta) {
      instance.info(meta ?? {}, message);
    },

    warn(message, meta) {
      instance.warn(meta ?? {}, message);
    },

    error(error, message = "Unhandled error", meta) {
      const safeMeta = { ...meta };

      // Reserve both keys for the actual exception.
      delete safeMeta.error;
      delete safeMeta.err;

      instance.error(
        {
          ...safeMeta,
          err: error,
        },
        message,
      );
    },

    child(context) {
      return wrapLogger(instance.child(context));
    },
  };
}

/**
 * Creates an independently configured application logger.
 */
export function createAppLogger(options: CreateLoggerOptions = {}): AppLogger {
  return wrapLogger(createLogger(options));
}

/**
 * Default application logger.
 *
 * Wraps the shared Pino instance so existing logger spies
 * and application-wide configuration remain consistent.
 */
export const appLogger = wrapLogger(logger);
