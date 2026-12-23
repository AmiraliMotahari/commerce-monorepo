import Link from "next/link";
import { CompassIcon } from "lucide-react";

import { Button } from "@shop/ui/components/button";

export default function NotFound() {
  return (
    <div className="grid min-h-svh place-items-center px-6">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground">
          <CompassIcon className="size-5" />
        </div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The admin route you requested does not exist, or the record was
          removed.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Return to overview</Link>
        </Button>
      </div>
    </div>
  );
}
