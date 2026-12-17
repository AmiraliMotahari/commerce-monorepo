"use client";

import { ErrorState } from "@/components/error-state";
import { Button } from "@shop/ui/components/button";
import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <div className="mx-auto max-w-(--breakpoint-2xl) px-4 py-12">
        <ErrorState
          title="Something went wrong"
          description="We hit an unexpected problem. Please try again. If it keeps happening, contact support."
          retry={reset}
          className="p-12"
        >
          <Button asChild variant="outline">
            <Link href="/">Back to homepage</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/support">Contact support</Link>
          </Button>
        </ErrorState>
      </div>
    </>
  );
}
