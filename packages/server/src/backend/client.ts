import "server-only";

import axios, { type AxiosRequestConfig, type Method } from "axios";
import Https from "node:https";

import {
  mergeSetCookie,
  serializeCookies,
  SESSION_COOKIE_NAME,
  type BackendCookieJar,
} from "./cookies";
import {
  BackendRequestError,
  backendErrorFromResponse,
  type BackendMethod,
} from "./errors";

export type BackendQueryValue =
  | string
  | number
  | boolean
  | null
  | undefined;

export type BackendTransportRequest = {
  method: BackendMethod;
  url: string;
  headers: Record<string, string>;
  params?: Record<string, BackendQueryValue>;
  data?: unknown;
  responseType: "json" | "arraybuffer";
  timeout: number;
  httpsAgent?: Https.Agent;
};

export type BackendTransportResponse = {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  data: unknown;
};

export type BackendTransport = (
  request: BackendTransportRequest,
) => Promise<BackendTransportResponse>;

export type BackendClientOptions = {
  baseUrl: string;
  allowInsecureTls?: boolean;
  timeoutMs?: number;
  transport?: BackendTransport;
};

export type BackendRequestOptions = {
  method: BackendMethod;
  path: string;
  query?: Record<string, BackendQueryValue>;
  body?: unknown;
  headers?: Record<string, string>;
  csrf?: boolean;
  responseType?: "json" | "arraybuffer";
  sessionKey?: string;
};

export type BackendResult<T> = {
  data: T;
  sessionKey?: string;
  status: number;
  headers: Record<string, string | string[] | undefined>;
};

function axiosTransport(
  options: BackendClientOptions,
): BackendTransport {
  const httpsAgent = options.allowInsecureTls
    ? new Https.Agent({ rejectUnauthorized: false })
    : undefined;

  return async (request) => {
    const config: AxiosRequestConfig = {
      baseURL: options.baseUrl,
      method: request.method as Method,
      url: request.url,
      headers: request.headers,
      params: request.params,
      data: request.data,
      responseType: request.responseType,
      timeout: request.timeout,
      httpsAgent: request.httpsAgent ?? httpsAgent,
      validateStatus: () => true,
    };

    const response = await axios.request(config);
    const headers: Record<string, string | string[] | undefined> = {};

    for (const [key, value] of Object.entries(response.headers)) {
      if (typeof value === "string" || Array.isArray(value)) {
        headers[key.toLowerCase()] = value as string | string[];
      }
    }

    return {
      status: response.status,
      headers,
      data: response.data,
    };
  };
}

function isMutation(method: BackendMethod) {
  return method !== "GET";
}

export class BackendClient {
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly transport: BackendTransport;

  constructor(options: BackendClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, "");
    this.timeout = options.timeoutMs ?? 15_000;
    this.transport = options.transport ?? axiosTransport(options);
  }

  private async send<T>(
    request: Omit<BackendRequestOptions, "csrf"> & {
      cookies: BackendCookieJar;
      sessionKey?: string;
      responseType: NonNullable<BackendRequestOptions["responseType"]>;
    },
  ): Promise<BackendResult<T> & { cookies: BackendCookieJar }> {
    const cookieHeader = serializeCookies(request.cookies);
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...request.headers,
    };

    if (cookieHeader) {
      headers.Cookie = cookieHeader;
    }

    if (request.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    try {
      const response = await this.transport({
        method: request.method,
        url: `${this.baseUrl}${request.path}`,
        headers,
        params: request.query,
        data: request.body,
        responseType: request.responseType,
        timeout: this.timeout,
      });

      if (response.status >= 400) {
        throw backendErrorFromResponse(response.status, response.data);
      }

      const mergedCookies = mergeSetCookie(request.cookies, response.headers["set-cookie"]);

      return {
        data: response.data as T,
        sessionKey: mergedCookies[SESSION_COOKIE_NAME] ?? request.sessionKey,
        status: response.status,
        headers: response.headers,
        cookies: mergedCookies,
      };
    } catch (error) {
      if (error instanceof BackendRequestError) throw error;

      throw new BackendRequestError(
        "Could not reach the shop API. Check the backend connection and try again.",
        {
          code: "NETWORK",
          cause: error,
        },
      );
    }
  }

  private async fetchCsrfToken(
    cookies: BackendCookieJar,
  ): Promise<{ token: string; cookies: BackendCookieJar; sessionKey?: string }> {
    const response = await this.send<{ token?: string }>({
      method: "GET",
      path: "/api/v1/auth/csrf",
      cookies,
      responseType: "json",
    });

    if (!response.data?.token) {
      throw new BackendRequestError("The API did not return a CSRF token.", {
        status: response.status,
        code: "UNKNOWN",
      });
    }

    return {
      token: response.data.token,
      cookies: response.cookies,
      sessionKey: response.sessionKey,
    };
  }

  async request<T>(
    options: BackendRequestOptions,
  ): Promise<BackendResult<T>> {
    let cookies: BackendCookieJar = {};
    if (options.sessionKey) {
      cookies[SESSION_COOKIE_NAME] = options.sessionKey;
    }
    const headers = { ...(options.headers ?? {}) };

    if (isMutation(options.method) && options.csrf !== false) {
      const csrf = await this.fetchCsrfToken(cookies);
      cookies = csrf.cookies;
      if (csrf.sessionKey) {
        cookies[SESSION_COOKIE_NAME] = csrf.sessionKey;
      }
      headers["X-CSRF-Token"] = csrf.token;
    }

    const result = await this.send<T>({
      ...options,
      cookies,
      headers,
      sessionKey: options.sessionKey,
      responseType: options.responseType ?? "json",
    });

    return {
      data: result.data,
      sessionKey: result.sessionKey,
      status: result.status,
      headers: result.headers,
    };
  }
}

export function createBackendClient(options: BackendClientOptions) {
  return new BackendClient(options);
}
