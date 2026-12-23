export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export const initialActionState: ActionState = {
  status: "idle",
};

export function validationState(error: {
  issues: Array<{ path: PropertyKey[]; message: string }>;
}): ActionState {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path.length
      ? issue.path.map(String).join(".")
      : "form";
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }

  return {
    status: "error",
    message: "Check the highlighted fields and try again.",
    fieldErrors,
  };
}

export function firstFieldError(
  state: ActionState,
  field: string,
): string | undefined {
  return state.fieldErrors?.[field]?.[0];
}
