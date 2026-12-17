"use client";

import { Button } from "@shop/ui/components/button";
import { useRouter } from "next/navigation";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <html lang="en">
      <body>
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 p-8 text-center">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">
            We hit an unexpected problem. Please try again. No technical details are shown.
          </p>
          <div className="flex gap-3">
            <Button type="button" onClick={reset}>Try again</Button>
            <Button type="button" variant="outline" onClick={() => router.push("/")}>Back to homepage</Button>
          </div>
        </main>
      </body>
    </html>
  );
}
