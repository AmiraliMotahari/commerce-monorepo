export default function Loading() {
  return (
    <div className="mx-auto max-w-(--breakpoint-2xl) px-4">
      <div className="flex flex-col rounded-lg border border-neutral-200 bg-white p-8 md:p-12 lg:flex-row lg:gap-8 dark:border-neutral-800 dark:bg-black">
        <div className="h-full w-full basis-full lg:basis-4/6">
          <div className="relative aspect-square max-h-137.5 w-full animate-pulse rounded-lg bg-neutral-100 dark:bg-neutral-800" />
        </div>
        <div className="basis-full space-y-4 lg:basis-2/6">
          <div className="h-8 w-2/3 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
          <div className="h-5 w-1/3 animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
          <div className="h-24 w-full animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
          <div className="h-11 w-full animate-pulse rounded bg-neutral-100 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  );
}
