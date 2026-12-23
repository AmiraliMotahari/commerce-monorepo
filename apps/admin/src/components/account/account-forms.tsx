"use client";

import { useActionState, useEffect, useState } from "react";
import { KeyRoundIcon, SaveIcon } from "lucide-react";
import { toast } from "sonner";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";

import {
  changePasswordAction,
  updateProfileAction,
} from "@/actions/account";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import {
  firstFieldError,
  initialActionState,
  type ActionState,
} from "@/lib/action-state";

export function AccountProfileForm({
  initialName,
  email,
}: {
  initialName: string;
  email: string;
}) {
  const [state, formAction] = useActionState(
    updateProfileAction,
    initialActionState,
  );
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (state.status === "success") {
      toast.success(state.message ?? "Profile updated.");
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <ActionFeedback state={state} />

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="account-email">Email</FieldLabel>
          <Input
            id="account-email"
            value={email}
            readOnly
            disabled
            className="h-9 bg-muted/50 md:text-sm"
          />
          <FieldDescription>
            The sign-in email cannot be changed from this console.
          </FieldDescription>
        </Field>

        <Field data-invalid={Boolean(firstFieldError(state, "name"))}>
          <FieldLabel htmlFor="account-name">Display name</FieldLabel>
          <Input
            id="account-name"
            name="name"
            className="h-9 md:text-sm"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(firstFieldError(state, "name"))}
            maxLength={120}
            required
          />
          <FieldError>{firstFieldError(state, "name")}</FieldError>
        </Field>
      </FieldGroup>

      <SubmitButton pendingText="Saving profile…">
        <SaveIcon />
        Save profile
      </SubmitButton>
    </form>
  );
}

export function PasswordChangeForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [state, formAction] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await changePasswordAction(previous, formData);
      if (result.status === "success") {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        toast.success(result.message ?? "Password changed.");
      }
      return result;
    },
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <ActionFeedback state={state} />

      <FieldGroup className="gap-4">
        <Field
          data-invalid={Boolean(firstFieldError(state, "current_password"))}
        >
          <FieldLabel htmlFor="current-password">Current password</FieldLabel>
          <Input
            id="current-password"
            name="current_password"
            type="password"
            autoComplete="current-password"
            className="h-9 md:text-sm"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            aria-invalid={Boolean(
              firstFieldError(state, "current_password"),
            )}
            maxLength={128}
            required
          />
          <FieldError>
            {firstFieldError(state, "current_password")}
          </FieldError>
        </Field>

        <Field
          data-invalid={Boolean(firstFieldError(state, "new_password"))}
        >
          <FieldLabel htmlFor="new-password">New password</FieldLabel>
          <Input
            id="new-password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            className="h-9 md:text-sm"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            aria-invalid={Boolean(firstFieldError(state, "new_password"))}
            maxLength={128}
            required
          />
          <FieldDescription>
            Use at least 12 characters. Up to 128 characters are allowed.
          </FieldDescription>
          <FieldError>{firstFieldError(state, "new_password")}</FieldError>
        </Field>

        <Field
          data-invalid={Boolean(firstFieldError(state, "confirm_password"))}
        >
          <FieldLabel htmlFor="confirm-password">
            Confirm new password
          </FieldLabel>
          <Input
            id="confirm-password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            className="h-9 md:text-sm"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            aria-invalid={Boolean(
              firstFieldError(state, "confirm_password"),
            )}
            maxLength={128}
            required
          />
          <FieldError>
            {firstFieldError(state, "confirm_password")}
          </FieldError>
        </Field>
      </FieldGroup>

      <SubmitButton variant="outline" pendingText="Changing password…">
        <KeyRoundIcon />
        Change password
      </SubmitButton>
    </form>
  );
}
