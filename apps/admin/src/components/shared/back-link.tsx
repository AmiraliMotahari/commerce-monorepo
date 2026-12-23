import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@shop/ui/components/button";

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      asChild
      variant="ghost"
      size="sm"
      className="-ml-2 text-muted-foreground hover:text-foreground"
    >
      <Link href={href}>
        <ArrowLeftIcon />
        {children}
      </Link>
    </Button>
  );
}
