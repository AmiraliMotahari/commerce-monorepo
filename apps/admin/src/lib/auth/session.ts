import "server-only";

import { cookies } from "next/headers";

import { ADMIN_SESSION_COOKIE } from "./constants";

export type AdminSession = {
  sessionKey: string;
};

export function normalizeAdminSessionKey(
  value: string | undefined,
): string | null {
  if (typeof value !== "string" || value.length === 0) return null;
  return value;
}

export function createAdminSession(sessionKey: string): AdminSession {
  return { sessionKey };
}

export async function readAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const sessionKey = normalizeAdminSessionKey(
    store.get(ADMIN_SESSION_COOKIE)?.value,
  );
  if (!sessionKey) return null;
  return createAdminSession(sessionKey);
}

export async function writeAdminSession(sessionKey: string) {
  const store = await cookies();
  store.set(ADMIN_SESSION_COOKIE, sessionKey, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_SESSION_COOKIE);
}
