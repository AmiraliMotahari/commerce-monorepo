"use client";

import { Loader2Icon } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button } from "@shop/ui/components/button";

export function SubmitButton({
  children,
  pendingText = "Saving…",
  disabled,
  pending,
  ...props
}: React.ComponentProps<typeof Button> & {
  pendingText?: string;
  pending?: boolean;
}) {
  const { pending: formPending } = useFormStatus();
  const isPending = pending ?? formPending;

  return (
    <Button type="submit" disabled={isPending || disabled} {...props}>
      {isPending ? (
        <>
          <Loader2Icon className="animate-spin" />
          {pendingText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
