import { ZodError } from "zod";

import { AppError } from "../core/app-error";
import type { FieldErrors } from "../core/app-error";

import { findInErrorChain } from "./shared/error-chain";

export function fromZodError(error: unknown): AppError | undefined {
  const zodError = findInErrorChain(
    error,
    (value): value is ZodError => value instanceof ZodError,
  );

  if (!zodError) {
    return undefined;
  }

  const errors = new Map<string, string[]>();

  for (const issue of zodError.issues) {
    const field =
      issue.path.length > 0 ? issue.path.map(String).join(".") : "_root";

    const messages = errors.get(field) ?? [];

    messages.push(issue.message);

    errors.set(field, messages);
  }

  const fieldErrors = Object.fromEntries(errors) as FieldErrors;

  return new AppError({
    code: "VALIDATION_ERROR",
    publicMessage: "Please correct the highlighted fields.",
    diagnosticMessage: "Input validation failed.",
    fieldErrors,
    cause: zodError,
  });
}
