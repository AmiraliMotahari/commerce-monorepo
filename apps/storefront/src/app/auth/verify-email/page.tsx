"use client";

import { Button } from "@shop/ui/components/button";
import { Card, CardContent } from "@shop/ui/components/card";
import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type State =
  | { kind: "loading" }
  | { kind: "success" }
  | { kind: "error"; message: string }
  | { kind: "idle" };

export default function VerifyEmailPage() {
  const { adapter } = useAuth();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [state, setState] = useState<State>({
    kind: token ? "loading" : "idle",
  });

  useEffect(() => {
    if (!token) return;
    let active = true;
    adapter.verifyEmail(token).then((result) => {
      if (!active) return;
      setState(
        result.ok
          ? { kind: "success" }
          : { kind: "error", message: result.error },
      );
    });
    return () => {
      active = false;
    };
  }, [token, adapter]);

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
        {state.kind === "loading" ? (
          <p className="text-sm text-muted-foreground">Verifying your email…</p>
        ) : null}
        {state.kind === "idle" ? (
          <>
            <h1 className="text-xl font-bold">Verify your email</h1>
            <p className="text-sm text-muted-foreground">
              We sent a verification link. Open it to verify your email. (No
              email is sent in dummy mode.)
            </p>
          </>
        ) : null}
        {state.kind === "success" ? (
          <>
            <h1 className="text-xl font-bold text-green-600">Email verified</h1>
            <p className="text-sm text-muted-foreground">
              Your email has been verified.
            </p>
            <Button asChild>
              <Link href="/auth/login">Continue to login</Link>
            </Button>
          </>
        ) : null}
        {state.kind === "error" ? (
          <>
            <h1 className="text-xl font-bold text-destructive">
              Verification failed
            </h1>
            <p className="text-sm text-muted-foreground">{state.message}</p>
            <Button asChild variant="outline">
              <Link href="/auth/signup">Back to signup</Link>
            </Button>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
