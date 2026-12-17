import "server-only";

import { logger } from "./index";

export type LogMeta = Record<string, unknown>;

export const appLogger = {
  debug(message: string, meta?: LogMeta) {
    logger.debug(meta ?? {}, message);
  },

  info(message: string, meta?: LogMeta) {
    logger.info(meta ?? {}, message);
  },

  warn(message: string, meta?: LogMeta) {
    logger.warn(meta ?? {}, message);
  },

  error(error: unknown, message = "Unhandled error", meta?: LogMeta) {
    logger.error(
      {
        ...meta,
        err: error,
      },
      message,
    );
  },
};


