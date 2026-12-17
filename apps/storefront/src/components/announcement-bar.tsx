"use client";

import { XCircleIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@shop/ui/components/button";

export default function AnnouncementBar({
  message = "Free shipping on orders over $50. Easy returns within 30 days.",
}: {
  message?: string;
}) {
  const [close, setClose] = useState(false);

  if (close) return null;

  return (
    <div className="relative bg-primary px-4 py-2 text-center text-xs font-medium text-primary-foreground">
      <p>{message}</p>
      <Button
        className="absolute right-6 top-1/2 -translate-y-1/2 active:not-aria-[haspopup]:-translate-y-1/2"
        size={"icon-sm"}
        variant={"default"}
        onClick={() => setClose(true)}
      >
        <XCircleIcon />
      </Button>
    </div>
  );
}
