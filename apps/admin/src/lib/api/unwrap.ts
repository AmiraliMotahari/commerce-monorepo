import "server-only";

import { redirect } from "next/navigation";

import { AppError } from "@shop/server/error";
import type { ServiceResult } from "@shop/server/service";

export function unwrapServiceResult<T>(result: ServiceResult<T>): T {
  if (result.success) return result.data;

  if (result.errorCode === "UNAUTHENTICATED") {
    redirect("/login?expired=1");
  }

  throw new AppError({
    code: result.errorCode,
    publicMessage: result.error.message,
    ...(result.error.fieldErrors
      ? { fieldErrors: result.error.fieldErrors }
      : {}),
  });
}
