import { beforeEach, describe, expect, it, vi } from "vitest";

// import type {
//   AuthContext,
//   Permission,
//   UserRole,
// } from "@/features/auth/server/with-auth";

import { AppError } from "../error/core/app-error";
import {
  normalizeWithAdapters,
  serverErrorAdapters,
} from "../error/adapters/normalize.adapter";
import { appLogger } from "../logger/create-app-logger";
import { withService } from "./orchestrator.service";

const mocks = vi.hoisted(() => ({
  normalizeWithAdapters: vi.fn(),
  logDebug: vi.fn(),
  logError: vi.fn(),
  rethrow: vi.fn(),
  serverErrorAdapters: [vi.fn()],
}));

vi.mock("../error/adapters/normalize.adapter", () => ({
  normalizeWithAdapters: mocks.normalizeWithAdapters,
  serverErrorAdapters: mocks.serverErrorAdapters,
}));

vi.mock("../logger/create-app-logger", () => ({
  appLogger: {
    debug: mocks.logDebug,
    error: mocks.logError,
  },
}));

vi.mock("next/navigation", () => ({
  unstable_rethrow: mocks.rethrow,
}));

// type TestAuthContext = AuthContext; //todo

const DEFAULT_FALLBACK = "Something went wrong. Please try again.";

function createNormalizedError(
  code: ConstructorParameters<typeof AppError>[0]["code"] = "INTERNAL_ERROR",
  publicMessage = "A safe error message.",
  cause?: unknown,
) {
  return new AppError({
    code,
    publicMessage,
    diagnosticMessage: "Internal diagnostic information.",
    ...(cause === undefined ? {} : { cause }),
  });
}

//todo
// function createAuthContext(): TestAuthContext {
//   // The actual AuthContext is owned by the authentication module. The
//   // orchestrator only forwards this context to the callback.
//   return { user: { id: "user-123" } } as unknown as TestAuthContext;
// }

describe("service orchestrator", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.rethrow.mockImplementation(() => undefined);

    mocks.normalizeWithAdapters.mockImplementation(
      (
        error: unknown,
        _adapters: unknown,
        options?: { publicMessage?: string },
      ) =>
        createNormalizedError(
          "INTERNAL_ERROR",
          options?.publicMessage ?? DEFAULT_FALLBACK,
          error,
        ),
    );
  });

  describe("withService success path", () => {
    it("returns the discriminated success result", async () => {
      const data = { id: "museum-123", name: "City Museum" };
      const fn = vi.fn().mockResolvedValue(data);

      const result = await withService("museum.get", fn);

      expect(result).toEqual({
        success: true,
        error: undefined,
        errorCode: undefined,
        data,
      });
      expect(fn).toHaveBeenCalledOnce();
      expect(mocks.rethrow).not.toHaveBeenCalled();
      expect(normalizeWithAdapters).not.toHaveBeenCalled();
      expect(appLogger.error).not.toHaveBeenCalled();
      expect(appLogger.debug).not.toHaveBeenCalled();
    });

    it("supports an operation that resolves to undefined", async () => {
      const fn = vi.fn().mockResolvedValue(undefined);

      const result = await withService("museum.archive", fn);

      expect(result).toEqual({
        success: true,
        error: undefined,
        errorCode: undefined,
        data: undefined,
      });
    });

    it("does not execute the service function more than once", async () => {
      const fn = vi.fn().mockResolvedValue("done");

      await withService("museum.get", fn);

      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe("withService failure path", () => {
    it("normalizes an unknown exception with the server adapter registry", async () => {
      const originalError = new Error("Private database connection detail");
      const fn = vi.fn().mockRejectedValue(originalError);

      await withService("museum.get", fn, "Unable to retrieve museum.");

      expect(normalizeWithAdapters).toHaveBeenCalledOnce();
      expect(normalizeWithAdapters).toHaveBeenCalledWith(
        originalError,
        serverErrorAdapters,
        { publicMessage: "Unable to retrieve museum." },
      );
    });

    it("returns only the public error representation", async () => {
      const originalError = new Error("Original failure");
      const normalizedError = createNormalizedError(
        "DEPENDENCY_ERROR",
        "The operation could not be completed.",
        originalError,
      );
      mocks.normalizeWithAdapters.mockReturnValueOnce(normalizedError);

      const result = await withService("museum.get", () =>
        Promise.reject(originalError),
      );

      expect(result).toEqual({
        success: false,
        error: {
          code: "DEPENDENCY_ERROR",
          message: "The operation could not be completed.",
        },
        errorCode: "DEPENDENCY_ERROR",
        data: undefined,
      });

      expect(JSON.stringify(result)).not.toContain(
        "Internal diagnostic information",
      );
      expect(JSON.stringify(result)).not.toContain("Original failure");
    });

    it("uses the default fallback message when none is provided", async () => {
      await withService("museum.get", () => {
        throw new Error("Unexpected failure");
      });

      expect(normalizeWithAdapters).toHaveBeenCalledWith(
        expect.any(Error),
        serverErrorAdapters,
        { publicMessage: DEFAULT_FALLBACK },
      );
    });

    it("logs the normalized AppError with service context", async () => {
      const originalError = new Error("Original failure");
      const normalizedError = createNormalizedError(
        "NOT_FOUND",
        "Museum not found.",
        originalError,
      );
      mocks.normalizeWithAdapters.mockReturnValueOnce(normalizedError);

      await withService("museum.get", () => Promise.reject(originalError));

      expect(appLogger.error).toHaveBeenCalledOnce();
      expect(appLogger.error).toHaveBeenCalledWith(
        normalizedError,
        "museum.get failed",
        {
          source: "service",
          serviceName: "museum.get",
          errorCode: "NOT_FOUND",
        },
      );
    });

    it("logs cancellation at debug level instead of error level", async () => {
      const cancellation = createNormalizedError(
        "CANCELLED",
        "The operation was cancelled.",
      );
      mocks.normalizeWithAdapters.mockReturnValueOnce(cancellation);

      const result = await withService("museum.search", () =>
        Promise.reject(new Error("AbortError")),
      );

      expect(result).toMatchObject({
        success: false,
        errorCode: "CANCELLED",
      });
      expect(appLogger.debug).toHaveBeenCalledWith(
        "museum.search was cancelled",
        {
          source: "service",
          serviceName: "museum.search",
          errorCode: "CANCELLED",
        },
      );
      expect(appLogger.error).not.toHaveBeenCalled();
    });

    it("rethrows Next.js control-flow exceptions before normalizing or logging", async () => {
      const redirectError = new Error("NEXT_REDIRECT");
      mocks.rethrow.mockImplementationOnce((error: unknown) => {
        if (error === redirectError) throw error;
      });

      await expect(
        withService("museum.redirect", () => Promise.reject(redirectError)),
      ).rejects.toBe(redirectError);

      expect(mocks.rethrow).toHaveBeenCalledWith(redirectError);
      expect(normalizeWithAdapters).not.toHaveBeenCalled();
      expect(appLogger.error).not.toHaveBeenCalled();
      expect(appLogger.debug).not.toHaveBeenCalled();
    });

    it("calls Next.js rethrow before invoking the normalizer", async () => {
      const originalError = new Error("ordinary application error");
      const order: string[] = [];

      mocks.rethrow.mockImplementation(() => {
        order.push("rethrow");
      });
      mocks.normalizeWithAdapters.mockImplementationOnce(() => {
        order.push("normalize");
        return createNormalizedError();
      });

      await withService("museum.get", () => Promise.reject(originalError));

      expect(order).toEqual(["rethrow", "normalize"]);
    });

    it("does not expose the original exception when normalization returns a safe AppError", async () => {
      const originalError = new Error("secret host and credentials");
      const normalizedError = createNormalizedError(
        "SERVICE_UNAVAILABLE",
        "The service is temporarily unavailable.",
        originalError,
      );
      mocks.normalizeWithAdapters.mockReturnValueOnce(normalizedError);

      const result = await withService("museum.get", () => {
        throw originalError;
      });

      expect(result.success).toBe(false);
      expect(JSON.stringify(result)).not.toContain(
        "secret host and credentials",
      );
    });
  });

  // TODO
  // describe("withServiceAccess", () => {
  //   it("passes the callback and authorization options to withAuthAndPermission", async () => {
  //     const context = createAuthContext();
  //     const callback = vi.fn().mockResolvedValue({ id: "museum-123" });
  //     const options = {
  //       permissions: ["museum:read"] as unknown as Permission,
  //       role: "ADMIN" as UserRole,
  //     };

  //     mocks.withAuthAndPermission.mockImplementationOnce(
  //       async (cb: (ctx: AuthContext) => Promise<unknown>) => cb(context),
  //     );

  //     const result = await withServiceAccess(
  //       "museum.get",
  //       callback,
  //       "Unable to retrieve museum.",
  //       options,
  //     );

  //     expect(mocks.withAuthAndPermission).toHaveBeenCalledOnce();
  //     expect(mocks.withAuthAndPermission).toHaveBeenCalledWith(
  //       callback,
  //       options,
  //     );
  //     expect(callback).toHaveBeenCalledWith(context);
  //     expect(result).toEqual({
  //       success: true,
  //       error: undefined,
  //       errorCode: undefined,
  //       data: { id: "museum-123" },
  //     });
  //   });

  //   it("uses default options when permissions and role are omitted", async () => {
  //     const callback = vi.fn().mockResolvedValue("authorized result");
  //     const context = createAuthContext();

  //     mocks.withAuthAndPermission.mockImplementationOnce(
  //       async (cb: (ctx: AuthContext) => Promise<unknown>) => cb(context),
  //     );

  //     await withServiceAccess("museum.list", callback);

  //     expect(mocks.withAuthAndPermission).toHaveBeenCalledWith(
  //       callback,
  //       undefined,
  //     );
  //   });

  //   it("normalizes authorization failures through the same service pipeline", async () => {
  //     const authorizationError = createNormalizedError(
  //       "FORBIDDEN",
  //       "You do not have permission to perform this action.",
  //     );
  //     mocks.withAuthAndPermission.mockRejectedValueOnce(authorizationError);
  //     mocks.normalizeWithAdapters.mockReturnValueOnce(authorizationError);

  //     const result = await withServiceAccess(
  //       "museum.delete",
  //       vi.fn().mockResolvedValue(undefined),
  //     );

  //     expect(result).toEqual({
  //       success: false,
  //       error: {
  //         code: "FORBIDDEN",
  //         message: "You do not have permission to perform this action.",
  //       },
  //       errorCode: "FORBIDDEN",
  //       data: undefined,
  //     });
  //     expect(normalizeWithAdapters).toHaveBeenCalledWith(
  //       authorizationError,
  //       serverErrorAdapters,
  //       { publicMessage: DEFAULT_FALLBACK },
  //     );
  //   });

  //   it("uses the supplied fallback message for authorization failures", async () => {
  //     mocks.withAuthAndPermission.mockRejectedValueOnce(
  //       new Error("Authorization infrastructure failure"),
  //     );

  //     await withServiceAccess(
  //       "museum.delete",
  //       vi.fn(),
  //       "Unable to complete this authorized operation.",
  //     );

  //     expect(normalizeWithAdapters).toHaveBeenCalledWith(
  //       expect.any(Error),
  //       serverErrorAdapters,
  //       { publicMessage: "Unable to complete this authorized operation." },
  //     );
  //   });

  //   it("propagates Next.js control-flow errors thrown by the authorization wrapper", async () => {
  //     const notFoundError = new Error("NEXT_NOT_FOUND");
  //     mocks.withAuthAndPermission.mockRejectedValueOnce(notFoundError);
  //     mocks.rethrow.mockImplementationOnce((error: unknown) => {
  //       if (error === notFoundError) throw error;
  //     });

  //     await expect(
  //       withServiceAccess("museum.get", vi.fn()),
  //     ).rejects.toBe(notFoundError);

  //     expect(normalizeWithAdapters).not.toHaveBeenCalled();
  //     expect(appLogger.error).not.toHaveBeenCalled();
  //   });
  // });
});
