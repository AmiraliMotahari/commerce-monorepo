import "server-only";

import { BackendRequestError, createBackendClient } from "@shop/server/backend";
import type { BackendClient } from "@shop/server/backend";

function backendUrl() {
  const configured = process.env.BACKEND_URL?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV !== "production") {
    return "https://localhost:8443";
  }
  throw new Error("Missing required runtime env BACKEND_URL");
}

let cachedClient: BackendClient | undefined;

export function getBackendClient(): BackendClient {
  if (cachedClient) return cachedClient;

  const baseUrl = backendUrl();
  const isProduction = process.env.NODE_ENV === "production";
  const explicitlyInsecure = process.env.BACKEND_TLS_INSECURE === "true";

  if (isProduction && explicitlyInsecure) {
    throw new Error("BACKEND_TLS_INSECURE cannot be enabled in production");
  }

  let isLocal = false;
  try {
    const hostname = new URL(baseUrl).hostname;
    isLocal = hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    isLocal = false;
  }

  cachedClient = createBackendClient({
    baseUrl,
    allowInsecureTls: !isProduction && (explicitlyInsecure || isLocal),
  });

  return cachedClient;
}

export { BackendRequestError };
