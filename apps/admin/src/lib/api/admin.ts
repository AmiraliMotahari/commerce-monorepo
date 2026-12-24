import "server-only";

import { redirect } from "next/navigation";

import type { BackendRequestOptions } from "@shop/server/backend";
import { BackendRequestError, getBackendClient } from "./backend";
import { clearAdminSession, writeAdminSession } from "../auth/session";

async function handleBackendFailure(error: unknown): Promise<never> {
  if (error instanceof BackendRequestError && error.status === 401) {
    try {
      await clearAdminSession();
    } catch {
      void 0;
    }
    redirect("/login?expired=1");
  }

  throw error;
}

export async function adminRead<T>(
  sessionKey: string,
  options: BackendRequestOptions,
): Promise<T> {
  try {
    const result = await getBackendClient().request<T>({
      ...options,
      sessionKey,
    });
    return result.data;
  } catch (error) {
    return handleBackendFailure(error);
  }
}

export async function adminWrite<T>(
  sessionKey: string,
  options: BackendRequestOptions,
): Promise<T> {
  try {
    const result = await getBackendClient().request<T>({
      ...options,
      sessionKey,
    });

    if (result.sessionKey) {
      await writeAdminSession(result.sessionKey);
    }

    return result.data;
  } catch (error) {
    return handleBackendFailure(error);
  }
}
