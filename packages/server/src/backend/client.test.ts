import { describe, expect, it } from "vitest";

import {
  createBackendClient,
  type BackendTransportRequest,
  type BackendTransportResponse,
} from "./client";
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME } from "./cookies";
import { BackendRequestError } from "./errors";

function recordingTransport(
  respond: (request: BackendTransportRequest) => BackendTransportResponse,
) {
  const requests: BackendTransportRequest[] = [];
  return {
    requests,
    transport: async (request: BackendTransportRequest) => {
      requests.push(request);
      return respond(request);
    },
  };
}

describe("BackendClient", () => {
  it("fetches a fresh CSRF token before mutations and merges cookies", async () => {
    const { requests, transport } = recordingTransport((request) => {
      if (request.url.endsWith("/api/v1/auth/csrf")) {
        return {
          status: 200,
          headers: {
            "set-cookie": [
              `${CSRF_COOKIE_NAME}=csrf-1; Path=/; Secure; HttpOnly`,
            ],
          },
          data: { token: "csrf-token-1" },
        };
      }

      return {
        status: 201,
        headers: {
          "set-cookie": [
            `${SESSION_COOKIE_NAME}=session-2; Path=/; Secure; HttpOnly`,
          ],
        },
        data: { id: "product-1" },
      };
    });

    const client = createBackendClient({
      baseUrl: "https://backend.test/",
      transport,
    });

    const result = await client.request<{ id: string }>({
      method: "POST",
      path: "/api/v1/products",
      cookies: { [SESSION_COOKIE_NAME]: "session-1" },
      body: { name: "Linen shirt" },
    });

    expect(requests).toHaveLength(2);
    expect(requests[0]).toMatchObject({
      method: "GET",
      url: "https://backend.test/api/v1/auth/csrf",
    });
    expect(requests[0]?.headers.Cookie).toBe(
      `${SESSION_COOKIE_NAME}=session-1`,
    );
    expect(requests[1]).toMatchObject({
      method: "POST",
      url: "https://backend.test/api/v1/products",
    });
    expect(requests[1]?.headers["X-CSRF-Token"]).toBe("csrf-token-1");
    expect(requests[1]?.headers.Cookie).toContain(
      `${SESSION_COOKIE_NAME}=session-1`,
    );
    expect(requests[1]?.headers.Cookie).toContain(
      `${CSRF_COOKIE_NAME}=csrf-1`,
    );
    expect(requests[1]?.headers["Content-Type"]).toBe("application/json");
    expect(result.data).toEqual({ id: "product-1" });
    expect(result.cookies).toEqual({
      [SESSION_COOKIE_NAME]: "session-2",
      [CSRF_COOKIE_NAME]: "csrf-1",
    });
  });

  it("does not fetch a CSRF token for reads or opted-out mutations", async () => {
    const { requests, transport } = recordingTransport(() => ({
      status: 200,
      headers: {},
      data: { ok: true },
    }));
    const client = createBackendClient({
      baseUrl: "https://backend.test",
      transport,
    });

    await client.request({
      method: "GET",
      path: "/api/v1/categories",
      query: { PageNumber: 1 },
    });
    await client.request({
      method: "POST",
      path: "/api/v1/auth/login",
      csrf: false,
      body: { email: "a@b.co", password: "pw" },
    });

    expect(requests).toHaveLength(2);
    expect(requests[0]?.headers["X-CSRF-Token"]).toBeUndefined();
    expect(requests[0]?.params).toEqual({ PageNumber: 1 });
    expect(requests[1]?.headers["X-CSRF-Token"]).toBeUndefined();
  });

  it("maps API failures to BackendRequestError", async () => {
    const { transport } = recordingTransport(() => ({
      status: 400,
      headers: {},
      data: {
        title: "Validation failed",
        detail: "The submitted product is invalid.",
        errors: { Name: ["Name is required."] },
      },
    }));
    const client = createBackendClient({
      baseUrl: "https://backend.test",
      transport,
    });

    await expect(
      client.request({
        method: "GET",
        path: "/api/v1/products/1",
      }),
    ).rejects.toMatchObject({
      name: "BackendRequestError",
      status: 400,
      code: "VALIDATION",
      message: "The submitted product is invalid.",
      fieldErrors: { Name: ["Name is required."] },
    });
  });

  it("rejects a CSRF response without a token", async () => {
    const { transport } = recordingTransport(() => ({
      status: 200,
      headers: {},
      data: {},
    }));
    const client = createBackendClient({
      baseUrl: "https://backend.test",
      transport,
    });

    let caught: unknown;
    try {
      await client.request({
        method: "PUT",
        path: "/api/v1/categories/1",
        body: { name: "New" },
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(BackendRequestError);
    expect(caught).toMatchObject({
      code: "UNKNOWN",
      message: "The API did not return a CSRF token.",
    });
  });

  it("wraps transport failures as network errors", async () => {
    const client = createBackendClient({
      baseUrl: "https://backend.test",
      transport: async () => {
        throw new Error("socket hang up");
      },
    });

    let caught: unknown;
    try {
      await client.request({ method: "GET", path: "/api/v1/categories" });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(BackendRequestError);
    expect(caught).toMatchObject({
      status: 0,
      code: "NETWORK",
    });
  });
});
