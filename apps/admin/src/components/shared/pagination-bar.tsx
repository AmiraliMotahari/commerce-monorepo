import Link from "next/link";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";

import { Button } from "@shop/ui/components/button";
import { buildQueryString } from "@/lib/search-params";

export function PaginationBar({
  basePath,
  page,
  totalPages,
  totalCount,
  hasPrevious,
  hasNext,
  params = {},
}: {
  basePath: string;
  page: number;
  totalPages: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
  params?: Record<string, string | number | undefined | null>;
}) {
  const previousHref = `${basePath}${buildQueryString({ ...params, page: page - 1 })}`;
  const nextHref = `${basePath}${buildQueryString({ ...params, page: page + 1 })}`;

  return (
    <div className="flex flex-col gap-3 border-t border-border/80 pt-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <p className="tabular-nums">
        {totalCount === 0
          ? "No records"
          : `Page ${page} of ${Math.max(totalPages, 1)} · ${totalCount} total`}
      </p>
      <div className="flex items-center gap-2">
        {hasPrevious ? (
          <Button asChild variant="outline" size="sm">
            <Link href={previousHref}>
              <ChevronLeftIcon />
              Previous
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            <ChevronLeftIcon />
            Previous
          </Button>
        )}
        {hasNext ? (
          <Button asChild variant="outline" size="sm">
            <Link href={nextHref}>
              Next
              <ChevronRightIcon />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Next
            <ChevronRightIcon />
          </Button>
        )}
      </div>
    </div>
  );
}
