import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@shop/ui/components/breadcrumb";
import Search from "@/components/layout/navbar/search";
import SortDropdown from "@/components/layout/search/sort-dropdown";
import ProductFilters from "@/components/layout/search/product-filters";
import Grid from "@/components/grid";
import Pagination from "@/components/pagination";
import ProductGridItems from "@/components/layout/product-grid-items";
import { Skeleton } from "@shop/ui/components/skeleton";
import { defaultSort, sorting } from "@/lib/constants";
import { getProducts, getCollections } from "@/lib/store";
import { createUrl, type RawSearchParams } from "@/lib/utils";
import { loadSearchParams } from "@/lib/search-params";
import { toStoreFilters, collectAttributes } from "@/lib/facets";
import Link from "next/link";
import { Suspense } from "react";
import { Separator } from "@shop/ui/components/separator";

export const metadata = {
  title: "All Products",
  description: "Browse our full catalog of products.",
};

const PAGE_SIZE = 12;

function clearParam(params: URLSearchParams, key: string): URLSearchParams {
  const next = new URLSearchParams(params.toString());
  next.delete(key);
  next.delete("page");
  return next;
}

function SearchSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-4 w-24" />
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="flex flex-col gap-3 rounded-lg border bg-card p-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-full" />
        </aside>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-48" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function SearchResults({ searchParams }: { searchParams?: Promise<RawSearchParams> }) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const rawParams = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => rawParams.append(key, v));
    else rawParams.set(key, value);
  }

  const state = await loadSearchParams(resolvedSearchParams);
  const sort = state.sort === "featured" ? null : state.sort;
  const { sortKey, reverse } = sorting.find((item) => item.slug === sort) || defaultSort;
  const query = state.q || undefined;
  const filters = toStoreFilters(state);

  const [allMatching, allProducts] = await Promise.all([
    getProducts({ query, sortKey, reverse, filters }),
    getProducts({}),
  ]);
  const attributes = collectAttributes(allProducts);

  const pageCount = Math.max(1, Math.ceil(allMatching.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, state.page), pageCount);
  const products = allMatching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const hasActiveFilters =
    Boolean(query) ||
    Object.keys(filters).length > 0 ||
    Boolean(sort);

  const suggestions = products.length === 0 ? allProducts.slice(0, 4) : [];

  return (
    <>
      <div className="md:hidden"><Search /></div>

      {query ? (
        <p className="text-sm text-muted-foreground">
          Results for <span className="font-semibold">&quot;{query}&quot;</span>{" "}
          <Link href={createUrl("/search", clearParam(rawParams, "q"))} className="underline">
            Clear search
          </Link>
        </p>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="flex flex-col gap-4 rounded-lg border bg-card p-4 lg:sticky lg:top-6 lg:h-fit">
          <Suspense fallback={null}>
            <ProductFilters attributes={attributes} />
          </Suspense>
          {hasActiveFilters ? (
            <Link
              href={query ? `/search?q=${encodeURIComponent(query)}` : "/search"}
              className="text-sm underline"
            >
              Reset all filters
            </Link>
          ) : null}
        </aside>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {allMatching.length} {allMatching.length === 1 ? "product" : "products"}
            </p>
            <SortDropdown />
          </div>

          {products.length > 0 ? (
            <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              <ProductGridItems products={products} />
            </Grid>
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-12 text-center">
              <h2 className="text-xl font-semibold">No products match your search</h2>
              <p className="text-sm text-muted-foreground">Try adjusting your filters or searching for something else.</p>
              {hasActiveFilters ? (
                <Link href={query ? `/search?q=${encodeURIComponent(query)}` : "/search"} className="text-sm underline">
                  Clear all filters
                </Link>
              ) : null}
              {suggestions.length ? (
                <div className="mt-4 w-full">
                  <h3 className="mb-4 text-sm font-medium">Popular products</h3>
                  <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    <ProductGridItems products={suggestions} />
                  </Grid>
                </div>
              ) : null}
            </div>
          )}

          <Pagination pathname="/search" searchParams={rawParams} page={page} pageCount={pageCount} />
        </div>
      </div>
    </>
  );
}

export default async function SearchPage(props: {
  searchParams?: Promise<RawSearchParams>;
}) {
  const collections = await getCollections();
  const categories = collections.filter((c) => c.handle);

  return (
    <div className="flex flex-col gap-8 py-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Shop</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Shop all products</h1>
        <p className="max-w-2xl text-muted-foreground">
          Discover our full catalog. Filter by size, color, brand, price, and availability, then sort how you like.
        </p>
      </header>

      {categories.length ? (
        <div className="flex flex-wrap gap-2" aria-label="Categories">
          <Link href="/search" className="rounded-full border bg-card px-3 py-1 text-sm hover:border-primary">All</Link>
          {categories.map((c) => (
            <Link key={c.handle} href={c.path} className="rounded-full border bg-card px-3 py-1 text-sm hover:border-primary">{c.title}</Link>
          ))}
        </div>
      ) : null}

      <Separator />

      <Suspense fallback={<SearchSkeleton />}>
        <SearchResults searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
