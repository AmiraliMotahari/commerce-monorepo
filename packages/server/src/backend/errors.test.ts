import { describe, expect, it } from "vitest";

import {
  BackendRequestError,
  backendErrorFromResponse,
} from "./errors";

describe("backendErrorFromResponse", () => {
  it("maps problem details, status codes, and field errors", () => {
    const error = backendErrorFromResponse(409, {
      title: "Conflict",
      detail: "A category with that name already exists.",
      errors: {
        Name: ["Already in use."],
        Code: "Duplicate",
        Ignored: [1, 2],
      },
    });

    expect(error).toBeInstanceOf(BackendRequestError);
    expect(error.status).toBe(409);
    expect(error.code).toBe("CONFLICT");
    expect(error.title).toBe("Conflict");
    expect(error.message).toBe("A category with that name already exists.");
    expect(error.fieldErrors).toEqual({
      Name: ["Already in use."],
      Code: ["Duplicate"],
    });
  });

  it("falls back to safe messages for non-JSON and server failures", () => {
    const unavailable = backendErrorFromResponse(503, "Service Unavailable");
    expect(unavailable.status).toBe(503);
    expect(unavailable.code).toBe("UNAVAILABLE");
    expect(unavailable.message).toBe(
      "The service is temporarily unavailable. Try again shortly.",
    );

    const unauthorized = backendErrorFromResponse(401, {
      title: "Unauthorized",
    });
    expect(unauthorized.code).toBe("UNAUTHORIZED");
    expect(unauthorized.message).toBe(
      "Your session has expired. Sign in again.",
    );

    const unknown = backendErrorFromResponse(418, null);
    expect(unknown.code).toBe("UNKNOWN");
    expect(unknown.message).toBe("The request could not be completed.");
  });
});
