import "server-only";

import { redirect } from "next/navigation";

import type { BackendRequestOptions } from "@shop/server/backend";
import {
  BackendRequestError,
  getBackendClient,
} from "./backend";
import { writeAdminSession, type AdminSession } from "../auth/session";

export async function adminRead<T>(
  session: AdminSession,
  options: BackendRequestOptions,
): Promise<T> {
  try {
    const result = await getBackendClient().request<T>({
      ...options,
      cookies: session.backendCookies,
    });
    return result.data;
  } catch (error) {
    if (error instanceof BackendRequestError && error.status === 401) {
      redirect("/login?expired=1");
    }
    throw error;
  }
}

export async function adminWrite<T>(
  session: AdminSession,
  options: BackendRequestOptions,
): Promise<T> {
  const result = await getBackendClient().request<T>({
    ...options,
    cookies: session.backendCookies,
  });

  await writeAdminSession({
    ...session,
    backendCookies: result.cookies,
  });

  return result.data;
}
