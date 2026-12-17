import axios, { type AxiosError } from "axios";

import { AppError } from "../core/app-error";

import { fromHttpError } from "./http.adapter";
import { findInErrorChain } from "./shared/error-chain";

export function fromAxiosError(error: unknown): AppError | undefined {
  const axiosError = findInErrorChain(
    error,
    (value): value is AxiosError<unknown> => axios.isAxiosError(value),
  );

  if (!axiosError) {
    return undefined;
  }

  const code = axiosError.code;

  // Explicit cancellation.
  if (code === "ERR_CANCELED" || axios.isCancel(axiosError)) {
    return new AppError({
      code: "CANCELLED",
      diagnosticMessage: "Axios request was cancelled.",
      cause: axiosError,
    });
  }

  // Timeout.
  if (code === "ETIMEDOUT" || code === "ECONNABORTED") {
    return new AppError({
      code: "TIMEOUT",
      diagnosticMessage: `Axios request timed out (${code}).`,
      cause: axiosError,
    });
  }

  // HTTP response received.
  if (axiosError.response) {
    return fromHttpError({
      status: axiosError.response.status,
      body: axiosError.response.data,
      headers: axiosError.response.headers,
      cause: axiosError,
    });
  }

  // Network failure without a usable HTTP response.
  if (code === "ERR_NETWORK" || axiosError.request) {
    return new AppError({
      code: "NETWORK_ERROR",
      diagnosticMessage: "Axios request failed without receiving a response.",
      cause: axiosError,
    });
  }

  // Unexpected response parsing failure.
  if (code === "ERR_BAD_RESPONSE") {
    return new AppError({
      code: "DEPENDENCY_ERROR",
      diagnosticMessage: "Axios could not process the external response.",
      cause: axiosError,
    });
  }

  // Unrecognized Axios error: allow another adapter to handle it.
  return undefined;
}
