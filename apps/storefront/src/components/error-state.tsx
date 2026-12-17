import { Button } from "@shop/ui/components/button";
import { cn } from "cn";
import { AlertCircleIcon } from "lucide-react";
import Link from "next/link";

export function ErrorState({
  title,
  description,
  icon,
  children,
  className,
  retry,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  retry?: () => void;
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center gap-4 rounded-lg border border-dashed p-12 text-center", className)}>
      {icon ?? <AlertCircleIcon className="h-8 w-8 text-muted-foreground" />}
      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        {description ? <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p> : null}
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {retry ? (
          <Button type="button" onClick={retry}>Try again</Button>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export const errorLinks = {
  home: (
    <Button asChild variant="outline"><Link href="/">Back to homepage</Link></Button>
  ),
  search: (
    <Button asChild variant="outline"><Link href="/search">Search products</Link></Button>
  ),
  support: (
    <Button asChild variant="ghost"><Link href="/support">Contact support</Link></Button>
  ),
};
