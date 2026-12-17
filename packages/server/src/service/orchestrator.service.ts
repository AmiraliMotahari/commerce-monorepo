import type { AppErrorCode, PublicAppError } from "../error/core";

import { toPublicAppError } from "../error/core";

import {
  normalizeWithAdapters,
  serverErrorAdapters,
} from "../error/adapters/normalize.adapter";

import { appLogger } from "../logger/create-app-logger";

import { unstable_rethrow as rethrow } from "next/navigation";
import { isAxiosError } from "axios";

type ServiceSuccess<T> = {
  success: true;
  error: undefined;
  errorCode: undefined;
  data: T;
};

type ServiceFailure = {
  success: false;
  error: PublicAppError;
  errorCode: AppErrorCode;
  data: undefined;
};

export type ServiceResult<T> = ServiceSuccess<T> | ServiceFailure;

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

export async function withService<T>(
  serviceName: string,
  fn: () => Promise<T>,
  fallbackErrorMessage = DEFAULT_ERROR_MESSAGE,
): Promise<ServiceResult<T>> {
  try {
    const data = await fn();

    return {
      success: true,
      error: undefined,
      errorCode: undefined,
      data,
    };
  } catch (error: unknown) {
    // Preserve Next.js redirects, notFound(), and other
    // framework-controlled exceptions.
    rethrow(error);

    if(isAxiosError(error)){
      console.log(error.toJSON());
      
    }else{
      console.log(error);
    }

    // Normalize using the configured server-side adapters.
    const normalizedError = normalizeWithAdapters(error, serverErrorAdapters, {
      publicMessage: fallbackErrorMessage,
    });

    // Cancellation is not necessarily an operational failure.
    const logMeta = {
      source: "service",
      serviceName,
      errorCode: normalizedError.code,
    };

    if (normalizedError.code === "CANCELLED") {
      appLogger.debug(`${serviceName} was cancelled`, logMeta);
    } else {
      appLogger.error(normalizedError, `${serviceName} failed`, logMeta);
    }

    // Only expose explicitly approved public information.
    const publicError = toPublicAppError(normalizedError);

    return {
      success: false,
      error: publicError,
      errorCode: publicError.code,
      data: undefined,
    };
  }
}
// TODO
// export type ServiceAccessOptions = {
//   permissions?: Permission;
//   role?: UserRole;
// };

// export async function withServiceAccess<TData>(
//   serviceName: string,
//   cb: (ctx: AuthContext) => Promise<TData>,
//   fallbackErrorMessage = DEFAULT_ERROR_MESSAGE,
//   options?: ServiceAccessOptions,
// ): Promise<ServiceResult<TData>> {
//   return withService(
//     serviceName,
//     () => withAuthAndPermission(cb, options),
//     fallbackErrorMessage,
//   );
// }
