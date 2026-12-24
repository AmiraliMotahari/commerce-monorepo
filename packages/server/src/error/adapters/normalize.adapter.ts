import { AppError } from "../core/app-error";
import { normalizeError } from "../core/normalize-error";

import { fromAxiosError } from "./axios.adapter";
import { fromBackendRequestError } from "./backend-error.adapter";
import { fromExternalBackendError } from "./external-backend.adapter";
import { fromPostgresError } from "./postgres.adapter";
import { fromZodError } from "./zod.adapter";

export type ErrorAdapter = (error: unknown) => AppError | undefined;

export type NormalizeWithAdaptersOptions = {
  publicMessage?: string;
};

export const applicationErrorAdapters = [
  fromBackendRequestError,
  fromExternalBackendError,
  fromZodError,

  fromAxiosError,
] satisfies readonly ErrorAdapter[];

export const serverErrorAdapters = [
  fromBackendRequestError,
  fromExternalBackendError,
  fromZodError,
  fromAxiosError,

  fromPostgresError,
] satisfies readonly ErrorAdapter[];

export function normalizeWithAdapters(
  error: unknown,
  adapters: readonly ErrorAdapter[] = serverErrorAdapters,
  options: NormalizeWithAdaptersOptions = {},
): AppError {
  if (error instanceof AppError) {
    return error;
  }

  for (const adapter of adapters) {
    const normalized = adapter(error);

    if (normalized) {
      return normalized;
    }
  }

  return normalizeError(error, options);
}
