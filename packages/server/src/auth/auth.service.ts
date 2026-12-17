import "server-only";

import { axiosClient } from "../lib/axios-client";
import { withService } from "../service/orchestrator.service";
import {
  loginSchema,
  LoginSchema,
  registerSchema,
  RegisterSchema,
} from "./auth.schema";

export const getCSRFTokenService = async () =>
  withService(
    "get-csrf-token",
    async () => {
      const response = await axiosClient.get<{ token: string }>(
        "/api/customer/v1/auth/csrf",
      );
      return response.data;
    },
    "Unable to get csrf token",
  );

export const registerService = async (values: RegisterSchema) =>
  withService("register-account", async () => {
    const csrf = await getCSRFTokenService();
    if (csrf.error) throw csrf.error;

    const parse = registerSchema.safeParse(values);
    if (parse.error) throw parse.error;

    const response = await axiosClient.post<{
      id: string;
      email: string;
      name: string;
      role: string;
    }>(
      "/api/customer/v1/auth/register",
      JSON.stringify({
        email: parse.data.email,
        name: parse.data.name,
        password: parse.data.password,
      }),
      {
        headers: {
          "X-CSRF-Token": csrf.data.token,
        },
      },
    );

    return response.data;
  });

export const loginService = async (values: LoginSchema) =>
  withService("register-account", async () => {
    const csrf = await getCSRFTokenService();
    if (csrf.error) throw csrf.error;

    const parse = loginSchema.safeParse(values);
    if (parse.error) throw parse.error;

    const response = await axiosClient.post<{
      id: string;
      email: string;
      name: string;
      role: string;
    }>(
      "/api/customer/v1/auth/login",
      JSON.stringify({
        email: parse.data.email,
        password: parse.data.password,
      }),
      {
        headers: {
          "X-CSRF-Token": csrf.data.token,
        },
      },
    );

    return response.data;
  });

export const logoutService = async () =>
  withService("register-account", async () => {
    const csrf = await getCSRFTokenService();
    if (csrf.error) throw csrf.error;

    await axiosClient.post("/api/customer/v1/auth/logout", {
      headers: {
        "X-CSRF-Token": csrf.data.token,
      },
    });

    return;
  });
