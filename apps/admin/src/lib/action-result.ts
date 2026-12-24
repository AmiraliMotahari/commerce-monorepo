type ValidationErrorsLike = {
  formErrors?: string[];
  fieldErrors?: Record<string, string[] | undefined>;
};

type ServerErrorLike = {
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export type ActionResultLike = {
  validationErrors?: ValidationErrorsLike;
  serverError?: ServerErrorLike;
};

function toPascalCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function firstFieldError(
  result: ActionResultLike | undefined,
  field: string,
): string | undefined {
  const validationError = result?.validationErrors?.fieldErrors?.[field]?.[0];
  if (validationError) return validationError;

  const serverFieldErrors = result?.serverError?.fieldErrors;
  if (!serverFieldErrors) return undefined;

  return (
    serverFieldErrors[field]?.[0] ??
    serverFieldErrors[toPascalCase(field)]?.[0]
  );
}

export function formErrorMessage(
  result: ActionResultLike | undefined,
): string | undefined {
  return (
    result?.validationErrors?.formErrors?.[0] ?? result?.serverError?.message
  );
}
