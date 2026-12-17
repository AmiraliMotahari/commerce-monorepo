// import axios from "axios";
import { z } from "zod";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppError } from "./core/app-error";
import { normalizeError } from "./core/normalize-error";
import { toPublicAppError } from "./core/public-error";

import { fromZodError } from "./adapters/zod.adapter";
// import { fromAxiosError } from "./adapters/axios.adapter";
import { fromHttpError, parseRetryAfter } from "./adapters/http.adapter";
import { fetchOrThrow, readJsonResponse } from "./adapters/native-fetch";
import {
  ExternalBackendFailure,
  fromExternalBackendError,
} from "./adapters/external-backend.adapter";
import { fromPostgresError } from "./adapters/postgres.adapter";
import {
  normalizeWithAdapters,
  serverErrorAdapters,
} from "./adapters/normalize.adapter";

function getZodError(): z.ZodError {
  const schema = z.object({
    user: z.object({
      email: z.string().email(),
    }),
  });

  const result = schema.safeParse({
    user: { email: "not-an-email" },
  });

  if (result.success) {
    throw new Error("Test setup failed: expected Zod validation to fail.");
  }

  return result.error;
}

function makeAxiosError(options: {
  code?: string;
  request?: unknown;
  response?: {
    status: number;
    data: unknown;
    headers?: unknown;
  };
  cancelled?: boolean;
}): unknown {
  const error = new Error("Axios request failed.");

  Object.assign(error, {
    isAxiosError: true,
    ...(options.code ? { code: options.code } : {}),
    ...(options.request !== undefined ? { request: options.request } : {}),
    ...(options.response ? { response: options.response } : {}),
    ...(options.cancelled ? { __CANCEL__: true } : {}),
  });

  return error;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("AppError core", () => {
  it("uses the default public message for its code", () => {
    const error = new AppError({ code: "NOT_FOUND" });

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
    expect(error.name).toBe("AppError");
    expect(error.code).toBe("NOT_FOUND");
    expect(error.message).toBe(error.publicMessage);
    expect(error.publicMessage).toBe("The requested resource was not found.");
  });

  it("keeps public and diagnostic messages separate", () => {
    const error = new AppError({
      code: "INTERNAL_ERROR",
      publicMessage: "Something went wrong.",
      diagnosticMessage: "Connection pool exhausted.",
    });

    expect(error.message).toBe("Something went wrong.");
    expect(error.publicMessage).toBe("Something went wrong.");
    expect(error.diagnosticMessage).toBe("Connection pool exhausted.");
  });

  it("preserves cause, field errors, and retry metadata", () => {
    const cause = new Error("Original failure");
    const error = new AppError({
      code: "VALIDATION_ERROR",
      cause,
      fieldErrors: { email: ["Invalid email"] },
      retry: { retryable: true, retryAfterMs: 1_000 },
    });

    expect(error.cause).toBe(cause);
    expect(error.fieldErrors?.email).toEqual(["Invalid email"]);
    expect(error.retry).toEqual({ retryable: true, retryAfterMs: 1_000 });
    expect(Object.isFrozen(error.fieldErrors)).toBe(true);
    expect(Object.isFrozen(error.fieldErrors?.email)).toBe(true);
    expect(Object.isFrozen(error.retry)).toBe(true);
  });

  it("preserves AppError identity during normalization", () => {
    const original = new AppError({ code: "FORBIDDEN" });

    expect(normalizeError(original)).toBe(original);
  });
});

describe("core normalizeError", () => {
  it("normalizes unknown errors without exposing their message", () => {
    const original = new Error("database password=secret");
    const normalized = normalizeError(original);

    expect(normalized.code).toBe("INTERNAL_ERROR");
    expect(normalized.message).toBe(
      "An unexpected error occurred. Please try again.",
    );
    expect(normalized.diagnosticMessage).toBe(
      "An unexpected application error occurred.",
    );
    expect(normalized.cause).toBe(original);
  });

  it("normalizes non-Error values", () => {
    const normalized = normalizeError("sensitive failure text");

    expect(normalized.code).toBe("INTERNAL_ERROR");
    expect(normalized.message).not.toContain("sensitive failure text");
  });

  it("recognizes direct and nested AbortError values", () => {
    const direct = new DOMException("Aborted", "AbortError");
    expect(normalizeError(direct).code).toBe("CANCELLED");

    const outer = new Error("Request wrapper failed.", { cause: direct });
    expect(normalizeError(outer).code).toBe("CANCELLED");
  });

  it("terminates safely for circular cause chains", () => {
    const first = new Error("first");
    const second = new Error("second");

    Object.defineProperty(first, "cause", { value: second });
    Object.defineProperty(second, "cause", { value: first });

    expect(() => normalizeError(first)).not.toThrow();
    expect(normalizeError(first).code).toBe("INTERNAL_ERROR");
  });
});

describe("public error serialization", () => {
  it("exposes only the public contract", () => {
    const error = new AppError({
      code: "DEPENDENCY_ERROR",
      publicMessage: "A required operation could not be completed.",
      diagnosticMessage: "Upstream host internal-db.local failed.",
      details: { authorization: "secret-token" },
      cause: new Error("private stack details"),
      retry: { retryable: true, retryAfterMs: 500 },
    });

    const result = toPublicAppError(error);

    expect(result).toEqual({
      code: "DEPENDENCY_ERROR",
      message: "A required operation could not be completed.",
    });
    expect(JSON.stringify(result)).not.toContain("secret-token");
    expect(JSON.stringify(result)).not.toContain("internal-db.local");
    expect(JSON.stringify(result)).not.toContain("private stack details");
  });

  it("preserves user-safe field errors", () => {
    const error = new AppError({
      code: "VALIDATION_ERROR",
      fieldErrors: {
        email: ["Enter a valid email address."],
      },
    });

    expect(toPublicAppError(error)).toEqual({
      code: "VALIDATION_ERROR",
      message: "Please check the provided values.",
      fieldErrors: {
        email: ["Enter a valid email address."],
      },
    });
  });
});

describe("Zod adapter", () => {
  it("converts Zod issues into field errors", () => {
    const error = getZodError();
    const normalized = fromZodError(error);

    expect(normalized).toBeInstanceOf(AppError);
    expect(normalized?.code).toBe("VALIDATION_ERROR");
    expect(normalized?.fieldErrors).toHaveProperty("user.email");
    expect(normalized?.cause).toBe(error);
  });

  it("finds a ZodError nested in an error cause", () => {
    const zodError = getZodError();
    const outer = new Error("Input processing failed.", {
      cause: zodError,
    });

    expect(fromZodError(outer)?.code).toBe("VALIDATION_ERROR");
  });

  it("returns undefined for unrelated errors", () => {
    expect(fromZodError(new Error("unrelated"))).toBeUndefined();
  });
});

describe("HTTP adapter", () => {
  it.each([
    [400, "INVALID_INPUT"],
    [401, "UNAUTHENTICATED"],
    [403, "FORBIDDEN"],
    [404, "NOT_FOUND"],
    [409, "CONFLICT"],
    [408, "TIMEOUT"],
    [429, "RATE_LIMITED"],
    [503, "SERVICE_UNAVAILABLE"],
    [500, "DEPENDENCY_ERROR"],
    [418, "REQUEST_REJECTED"],
  ] as const)("maps HTTP %i to %s", (status, code) => {
    expect(fromHttpError({ status }).code).toBe(code);
  });

  it("uses the HTTP status as authoritative over ProblemDetails.status", () => {
    const error = fromHttpError({
      status: 404,
      body: {
        type: "about:blank",
        title: "Not Found",
        status: 500,
        detail: "The requested museum does not exist.",
        instance: "/museums/123",
      },
    });

    expect(error.code).toBe("NOT_FOUND");
    expect(error.details).toMatchObject({
      httpStatus: 404,
      problemBodyStatus: 500,
      problemTitle: "Not Found",
      problemInstance: "/museums/123",
    });
    expect(error.diagnosticMessage).toBe(
      "The requested museum does not exist.",
    );
    expect(error.publicMessage).not.toBe(error.diagnosticMessage);
  });

  it("parses Retry-After delta-seconds", () => {
    expect(parseRetryAfter("3", 0)).toBe(3_000);
    expect(parseRetryAfter("0", 0)).toBe(0);
  });

  it("parses Retry-After HTTP dates", () => {
    const now = Date.parse("2026-01-01T00:00:00.000Z");
    const later = "Thu, 01 Jan 2026 00:00:05 GMT";

    expect(parseRetryAfter(later, now)).toBe(5_000);
  });

  it("ignores malformed Retry-After values", () => {
    expect(parseRetryAfter("not-a-date", 0)).toBeUndefined();
  });

  it("attaches retry metadata for retryable HTTP statuses", () => {
    const error = fromHttpError({
      status: 429,
      headers: { "Retry-After": "2" },
    });

    expect(error.retry).toEqual({
      retryable: true,
      retryAfterMs: 2_000,
    });
  });
});

// describe("Axios adapter", () => {
//   it("maps HTTP response errors through the HTTP adapter", () => {
//     const error = makeAxiosError({
//       response: {
//         status: 404,
//         data: { title: "Not found" },
//         headers: {},
//       },
//     });

//     expect(fromAxiosError(error)?.code).toBe("NOT_FOUND");
//   });

//   it("maps request timeouts", () => {
//     expect(fromAxiosError(makeAxiosError({ code: "ETIMEDOUT" }))?.code).toBe(
//       "TIMEOUT",
//     );

//     expect(fromAxiosError(makeAxiosError({ code: "ECONNABORTED" }))?.code).toBe(
//       "TIMEOUT",
//     );
//   });

//   it("maps network errors without an HTTP response", () => {
//     const error = makeAxiosError({
//       code: "ERR_NETWORK",
//       request: {},
//     });

//     expect(fromAxiosError(error)?.code).toBe("NETWORK_ERROR");
//   });

//   it("maps cancellation", () => {
//     const error = makeAxiosError({ code: "ERR_CANCELED" });

//     expect(fromAxiosError(error)?.code).toBe("CANCELLED");
//   });

//   it("returns undefined for non-Axios errors", () => {
//     expect(fromAxiosError(new Error("unrelated"))).toBeUndefined();
//   });
// });

describe("Fetch adapter", () => {
  it("returns successful responses unchanged", async () => {
    const response = new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchOrThrow("https://example.test/data")).resolves.toBe(
      response,
    );
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("converts unsuccessful HTTP responses", async () => {
    const response = new Response(
      JSON.stringify({
        title: "Not Found",
        status: 404,
        detail: "Resource not found.",
      }),
      {
        status: 404,
        headers: { "content-type": "application/problem+json" },
      },
    );
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(response));

    await expect(
      fetchOrThrow("https://example.test/missing"),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("maps aborted requests to CANCELLED", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockRejectedValue(new DOMException("Aborted", "AbortError")),
    );

    await expect(
      fetchOrThrow("https://example.test/data"),
    ).rejects.toMatchObject({ code: "CANCELLED" });
  });

  it("maps Fetch network TypeErrors to NETWORK_ERROR", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockRejectedValue(new TypeError("Failed to fetch")),
    );

    await expect(
      fetchOrThrow("https://example.test/data"),
    ).rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });

  it("normalizes malformed JSON response bodies", async () => {
    const response = new Response("not-json", { status: 200 });

    await expect(readJsonResponse(response)).rejects.toMatchObject({
      code: "DEPENDENCY_ERROR",
    });
  });
});

describe("external backend adapter", () => {
  it("maps an external HTTP failure", () => {
    const failure = new ExternalBackendFailure({
      provider: "StudioArtix",
      kind: "http",
      status: 404,
      body: { title: "Not Found" },
    });

    expect(fromExternalBackendError(failure)?.code).toBe("NOT_FOUND");
  });

  it("maps an unsuccessful Result envelope", () => {
    const failure = new ExternalBackendFailure({
      provider: "StudioArtix",
      kind: "result",
      status: 200,
      body: {
        isSuccess: false,
        data: null,
        errorMessage: "Private backend diagnostic.",
      },
    });
    const normalized = fromExternalBackendError(failure);

    expect(normalized?.code).toBe("REQUEST_REJECTED");
    expect(normalized?.details).toMatchObject({
      provider: "StudioArtix",
      status: 200,
      backendMessage: "Private backend diagnostic.",
    });
    expect(toPublicAppError(normalized!)).not.toHaveProperty(
      "diagnosticMessage",
    );
    expect(JSON.stringify(toPublicAppError(normalized!))).not.toContain(
      "Private backend diagnostic.",
    );
  });

  it("classifies invalid external responses as dependency errors", () => {
    const failure = new ExternalBackendFailure({
      provider: "StudioArtix",
      kind: "invalid-response",
      status: 200,
      cause: getZodError(),
    });

    expect(fromExternalBackendError(failure)?.code).toBe("DEPENDENCY_ERROR");
  });

  it("returns undefined for unrelated errors", () => {
    expect(fromExternalBackendError(new Error("unrelated"))).toBeUndefined();
  });
});

describe("PostgreSQL adapter", () => {
  it.each([
    ["23505", "CONFLICT"],
    ["23503", "CONFLICT"],
    ["40001", "DEPENDENCY_ERROR"],
    ["40P01", "DEPENDENCY_ERROR"],
    ["08006", "SERVICE_UNAVAILABLE"],
  ] as const)("maps SQLSTATE %s to %s", (code, expected) => {
    const error = Object.assign(new Error("Database failure"), { code });

    expect(fromPostgresError(error)?.code).toBe(expected);
  });

  it("marks transaction conflicts as retryable", () => {
    const error = Object.assign(new Error("Deadlock"), {
      code: "40P01",
    });

    expect(fromPostgresError(error)?.retry).toEqual({
      retryable: true,
    });
  });

  it("returns undefined for unknown SQLSTATE codes", () => {
    const error = Object.assign(new Error("Database failure"), {
      code: "99999",
    });

    expect(fromPostgresError(error)).toBeUndefined();
  });

  it("finds PostgreSQL errors in a cause chain", () => {
    const databaseError = Object.assign(new Error("Unique violation"), {
      code: "23505",
    });
    const outer = new Error("Repository operation failed.", {
      cause: databaseError,
    });

    expect(fromPostgresError(outer)?.code).toBe("CONFLICT");
  });
});

describe("central adapter pipeline", () => {
  it("normalizes external failures before inspecting their causes", () => {
    const axiosCause = makeAxiosError({
      response: {
        status: 404,
        data: { title: "Not Found" },
      },
    });
    const failure = new ExternalBackendFailure({
      provider: "StudioArtix",
      kind: "result",
      status: 200,
      body: {
        isSuccess: false,
        errorMessage: "Business operation rejected.",
      },
      cause: axiosCause,
    });

    const normalized = normalizeWithAdapters(failure, serverErrorAdapters);

    // External adapter wins; the nested Axios 404 must not replace the
    // HTTP-200 application-level rejection.
    expect(normalized.code).toBe("REQUEST_REJECTED");
  });

  it("falls back to the core normalizer for unknown errors", () => {
    const normalized = normalizeWithAdapters(
      new Error("Unexpected failure"),
      serverErrorAdapters,
    );

    expect(normalized.code).toBe("INTERNAL_ERROR");
  });

  it("supports custom adapter ordering", () => {
    const first = vi.fn(() => undefined);
    const secondError = new AppError({ code: "NOT_FOUND" });
    const second = vi.fn(() => secondError);
    const third = vi.fn(() => new AppError({ code: "FORBIDDEN" }));

    const result = normalizeWithAdapters(new Error("failure"), [
      first,
      second,
      third,
    ]);

    expect(result).toBe(secondError);
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
    expect(third).not.toHaveBeenCalled();
  });
});
