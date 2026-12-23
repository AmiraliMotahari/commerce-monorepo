"use server";

import { redirect } from "next/navigation";

import { BackendRequestError } from "@shop/server/backend";
import type { ActionState } from "@/lib/action-state";
import { validationState } from "@/lib/action-state";
import { getBackendClient } from "@/lib/api/backend";
import type { LoginRequest, ProfileResponse } from "@/lib/api/contracts";
import { loginSchema } from "@/lib/api/schemas";
import { safeNextPath } from "@/lib/auth/redirect";
import {
  createAdminSession,
  clearAdminSession,
  readAdminSession,
  writeAdminSession,
} from "@/lib/auth/session";

function loginFailure(error: unknown): ActionState {
  if (error instanceof BackendRequestError) {
    if (error.status === 401 || error.status === 400) {
      return {
        status: "error",
        message: "Email or password is incorrect.",
      };
    }
    if (error.status === 429) {
      return {
        status: "error",
        message: "Too many sign-in attempts. Wait a moment and try again.",
      };
    }
    return {
      status: "error",
      message: error.message,
    };
  }

  return {
    status: "error",
    message: "Could not sign in right now. Try again.",
  };
}

export async function loginAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return validationState(parsed.error);
  }

  const nextPath = safeNextPath(formData.get("next"));
  await clearAdminSession();

  try {
    const client = getBackendClient();
    const credentials: LoginRequest = parsed.data;

    const loginResult = await client.request<void>({
      method: "POST",
      path: "/api/v1/auth/login",
      body: credentials,
      cookies: {},
    });

    const profileResult = await client.request<ProfileResponse>({
      method: "GET",
      path: "/api/v1/users/me",
      cookies: loginResult.cookies,
    });

    const profile = profileResult.data;

    if (profile.role !== "admin") {
      await client
        .request<void>({
          method: "POST",
          path: "/api/v1/auth/logout",
          cookies: profileResult.cookies,
        })
        .catch(() => undefined);

      return {
        status: "error",
        message: "This account does not have admin access.",
      };
    }

    await writeAdminSession(
      createAdminSession(
        {
          id: profile.id,
          email: profile.email ?? credentials.email,
          name: profile.name ?? null,
          role: "admin",
        },
        profileResult.cookies,
      ),
    );
  } catch (error) {
    return loginFailure(error);
  }

  redirect(nextPath);
}

export async function logoutAction() {
  const session = await readAdminSession();

  if (session) {
    try {
      await getBackendClient().request<void>({
        method: "POST",
        path: "/api/v1/auth/logout",
        cookies: session.backendCookies,
      });
    } catch {
      void 0;
    }
  }

  await clearAdminSession();
  redirect("/login");
}
