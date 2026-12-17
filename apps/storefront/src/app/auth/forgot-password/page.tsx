"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@shop/ui/components/button";
import { Card, CardContent } from "@shop/ui/components/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";
import { useAuth } from "@/lib/auth";

const schema = z.object({ email: z.email("Enter a valid email address.") });
type Values = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const { adapter } = useAuth();
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    const result = await adapter.forgotPassword(email);
    // no email is sent in dummy mode; result carries a token for local testing
    if (result.ok) {
      setResetToken(result.data.resetToken ?? null);
      setSent(true);
    } else {
      setSent(true);
    }
  });

  return (
    <Card>
      <CardContent className="p-6">
        <FieldGroup>
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold">Forgot password</h1>
            <p className="text-sm text-balance text-muted-foreground">
              Enter your email and we&apos;ll send a reset link.
            </p>
          </div>

          {sent ? (
            <div
              role="status"
              className="rounded-md border border-green-600 bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950 dark:text-green-200"
            >
              If an account exists for that email, a reset link has been sent.
              (No email is sent in dummy mode.)
              {resetToken ? (
                <p className="mt-2 break-all">
                  Dummy reset link:{" "}
                  <Link
                    href={`/auth/reset-password?token=${resetToken}`}
                    className="underline"
                  >
                    /auth/reset-password?token=…
                  </Link>
                </p>
              ) : null}
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              noValidate
              className="flex flex-col gap-4"
            >
              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                {errors.email ? (
                  <FieldDescription className="text-destructive">
                    {errors.email.message}
                  </FieldDescription>
                ) : null}
              </Field>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending…" : "Send reset link"}
              </Button>
            </form>
          )}

          <FieldDescription className="text-center">
            <Link href="/auth/login" className="underline">
              Back to login
            </Link>
          </FieldDescription>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
