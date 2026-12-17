import { Button } from "@shop/ui/components/button";
import { createUrl } from "@/lib/utils";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";

export default function Pagination({
  pathname,
  searchParams,
  page,
  pageCount,
}: {
  pathname: string;
  searchParams: URLSearchParams;
  page: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;

  const href = (target: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (target <= 1) params.delete("page");
    else params.set("page", String(target));
    return createUrl(pathname, params);
  };

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-2">
      <Button asChild variant="outline" size="sm" aria-disabled={page <= 1}>
        <Link href={href(page - 1)} aria-label="Previous page" className={page <= 1 ? "pointer-events-none opacity-50" : undefined}>
          <ChevronLeftIcon className="h-4 w-4" />
        </Link>
      </Button>
      <span className="text-sm text-muted-foreground" aria-live="polite">
        Page {page} of {pageCount}
      </span>
      <Button asChild variant="outline" size="sm" aria-disabled={page >= pageCount}>
        <Link href={href(page + 1)} aria-label="Next page" className={page >= pageCount ? "pointer-events-none opacity-50" : undefined}>
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      </Button>
    </nav>
  );
}
