import { AppError } from "../core/app-error";

import { fromHttpError } from "./http.adapter";
import { walkErrorChain } from "./shared/error-chain";

function fromFetchTransportError(error: unknown): AppError | undefined {
  for (const current of walkErrorChain(error)) {
    if (typeof current !== "object" || current === null) {
      continue;
    }

    const name = (current as { name?: unknown }).name;

    if (name === "AbortError") {
      return new AppError({
        code: "CANCELLED",
        diagnosticMessage: "Fetch request was aborted.",
        cause: error,
      });
    }

    if (name === "TimeoutError") {
      return new AppError({
        code: "TIMEOUT",
        diagnosticMessage: "Fetch request timed out.",
        cause: error,
      });
    }
  }

  // Fetch commonly reports network/CORS failures as TypeError.
  if (error instanceof TypeError) {
    return new AppError({
      code: "NETWORK_ERROR",
      diagnosticMessage: "Fetch request failed.",
      cause: error,
    });
  }

  return undefined;
}

/**
 * Fetch wrapper that rejects on unsuccessful HTTP responses.
 *
 * Successful responses are returned untouched.
 */
export async function fetchOrThrow(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  let response: Response;

  try {
    response = await fetch(input, init);
  } catch (error) {
    throw fromFetchTransportError(error) ?? error;
  }

  if (!response.ok) {
    const body: unknown = await response
      .clone()
      .json()
      .catch(() => undefined);

    throw fromHttpError({
      status: response.status,
      headers: response.headers,
      body,
    });
  }

  return response;
}

/**
 * Reads a JSON response and converts malformed external JSON
 * into a dependency error.
 */
export async function readJsonResponse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (error) {
    throw new AppError({
      code: "DEPENDENCY_ERROR",
      publicMessage: "The external service returned an invalid response.",
      diagnosticMessage: "Failed to parse the external JSON response.",
      cause: error,
    });
  }
}
