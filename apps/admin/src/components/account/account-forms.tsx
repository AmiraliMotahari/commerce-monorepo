"use client";

import { useState } from "react";
import { KeyRoundIcon, SaveIcon } from "lucide-react";
import { useStateAction } from "next-safe-action/hooks";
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
import { firstFieldError } from "@/lib/action-result";

export function AccountProfileForm({
  initialName,
  email,
}: {
  initialName: string;
  email: string;
}) {
  const { formAction, result, isPending } = useStateAction(
    updateProfileAction,
    {
      onSuccess: ({ data }) => {
        toast.success(data?.message ?? "Profile updated.");
      },
    },
  );
  const [name, setName] = useState(initialName);

  return (
    <form action={formAction} className="space-y-4">
      <ActionFeedback result={result} />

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

        <Field data-invalid={Boolean(firstFieldError(result, "name"))}>
          <FieldLabel htmlFor="account-name">Display name</FieldLabel>
          <Input
            id="account-name"
            name="name"
            className="h-9 md:text-sm"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(firstFieldError(result, "name"))}
            maxLength={120}
            required
          />
          <FieldError>{firstFieldError(result, "name")}</FieldError>
        </Field>
      </FieldGroup>

      <SubmitButton pendingText="Saving profile…" pending={isPending}>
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
  const { formAction, result, isPending, reset } = useStateAction(
    changePasswordAction,
    {
      onSuccess: ({ data }) => {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        toast.success(data?.message ?? "Password changed.");
        reset();
      },
    },
  );

  return (
    <form action={formAction} className="space-y-4">
      <ActionFeedback result={result} />

      <FieldGroup className="gap-4">
        <Field
          data-invalid={Boolean(firstFieldError(result, "current_password"))}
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
              firstFieldError(result, "current_password"),
            )}
            maxLength={128}
            required
          />
          <FieldError>
            {firstFieldError(result, "current_password")}
          </FieldError>
        </Field>

        <Field
          data-invalid={Boolean(firstFieldError(result, "new_password"))}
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
            aria-invalid={Boolean(firstFieldError(result, "new_password"))}
            maxLength={128}
            required
          />
          <FieldDescription>
            Use at least 12 characters. Up to 128 characters are allowed.
          </FieldDescription>
          <FieldError>{firstFieldError(result, "new_password")}</FieldError>
        </Field>

        <Field
          data-invalid={Boolean(firstFieldError(result, "confirm_password"))}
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
              firstFieldError(result, "confirm_password"),
            )}
            maxLength={128}
            required
          />
          <FieldError>
            {firstFieldError(result, "confirm_password")}
          </FieldError>
        </Field>
      </FieldGroup>

      <SubmitButton
        variant="outline"
        pendingText="Changing password…"
        pending={isPending}
      >
        <KeyRoundIcon />
        Change password
      </SubmitButton>
    </form>
  );
}
