import { Skeleton } from "@shop/ui/components/skeleton";

export function PageLoading({
  rows = 4,
  withHeader = true,
}: {
  rows?: number;
  withHeader?: boolean;
}) {
  return (
    <div className="space-y-6" aria-label="Loading">
      {withHeader ? (
        <div className="space-y-2 border-b border-border/80 pb-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
      ) : null}
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}
