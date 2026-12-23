import "server-only";

import { createHash } from "node:crypto";
import { EncryptJWT, jwtDecrypt } from "jose";
import { cookies } from "next/headers";

import type { BackendCookieJar } from "@shop/server/backend";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
} from "./constants";

export type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  role: "admin";
};

export type AdminSession = {
  user: AdminUser;
  backendCookies: BackendCookieJar;
  expiresAt: number;
};

const DEV_SECRET =
  "local-development-admin-session-key-change-before-deploying";

function sessionKey() {
  const configured = process.env.ADMIN_SESSION_SECRET;
  if (!configured && process.env.NODE_ENV === "production") {
    throw new Error("Missing required runtime env ADMIN_SESSION_SECRET");
  }
  if (configured && configured.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters");
  }

  return createHash("sha256")
    .update(configured ?? DEV_SECRET)
    .digest();
}

function isCookieJar(value: unknown): value is BackendCookieJar {
  return (
    Boolean(value) &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.values(value as Record<string, unknown>).every(
      (item) => typeof item === "string",
    )
  );
}

export function createAdminSession(
  user: AdminUser,
  backendCookies: BackendCookieJar,
): AdminSession {
  return {
    user,
    backendCookies,
    expiresAt: Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000,
  };
}

export async function sealAdminSession(session: AdminSession) {
  return new EncryptJWT({
    user: session.user,
    backendCookies: session.backendCookies,
    expiresAt: session.expiresAt,
  })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(session.expiresAt / 1000))
    .encrypt(sessionKey());
}

export async function unsealAdminSession(
  token: string,
): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtDecrypt(token, sessionKey());
    const user = payload.user as Partial<AdminUser> | undefined;

    if (
      !user ||
      typeof user.id !== "string" ||
      typeof user.email !== "string" ||
      (typeof user.name !== "string" && user.name !== null) ||
      user.role !== "admin" ||
      !isCookieJar(payload.backendCookies) ||
      typeof payload.expiresAt !== "number" ||
      payload.expiresAt <= Date.now()
    ) {
      return null;
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name ?? null,
        role: "admin",
      },
      backendCookies: payload.backendCookies,
      expiresAt: payload.expiresAt,
    };
  } catch {
    return null;
  }
}

export async function readAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return unsealAdminSession(token);
}

export async function writeAdminSession(session: AdminSession) {
  const token = await sealAdminSession(session);
  const store = await cookies();
  store.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.expiresAt),
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_SESSION_COOKIE);
}
