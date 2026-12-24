"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangleIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@shop/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shop/ui/components/card";

export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg py-10">
      <Card>
        <CardHeader>
          <div className="mb-1 grid size-10 place-items-center rounded-lg bg-destructive/10 text-destructive">
            <AlertTriangleIcon className="size-5" />
          </div>
          <CardTitle>This view could not be loaded</CardTitle>
          <CardDescription>
            The admin API did not return a usable response. Check the backend
            connection and try again.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {process.env.NODE_ENV === "development" && error.message ? (
            <p className="rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs leading-5 wrap-break-word">
              {error.message}
            </p>
          ) : null}
          {error.digest ? (
            <p className="text-xs text-muted-foreground">
              Reference: <span className="font-mono">{error.digest}</span>
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={reset}>
              <RotateCcwIcon />
              Try again
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Back to overview</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
