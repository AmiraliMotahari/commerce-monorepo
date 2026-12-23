"use client";

import { useActionState, useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";

import { loginAction } from "@/actions/auth";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import {
  firstFieldError,
  initialActionState,
} from "@/lib/action-state";

export function LoginForm({
  nextPath,
  expired,
}: {
  nextPath: string;
  expired: boolean;
}) {
  const [state, formAction] = useActionState(loginAction, initialActionState);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={nextPath} />

      {expired ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-950">
          Your admin session expired. Sign in again to continue.
        </div>
      ) : null}

      <ActionFeedback state={state} />

      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(firstFieldError(state, "email"))}>
          <FieldLabel htmlFor="login-email">Email</FieldLabel>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="admin@example.com"
            className="h-9 md:text-sm"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(firstFieldError(state, "email"))}
            required
          />
          <FieldError>{firstFieldError(state, "email")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(firstFieldError(state, "password"))}>
          <FieldLabel htmlFor="login-password">Password</FieldLabel>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            className="h-9 md:text-sm"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(firstFieldError(state, "password"))}
            required
          />
          <FieldError>{firstFieldError(state, "password")}</FieldError>
        </Field>
      </FieldGroup>

      <SubmitButton className="h-9 w-full" pendingText="Signing in…">
        Sign in to operations
        <ArrowRightIcon />
      </SubmitButton>
    </form>
  );
}
