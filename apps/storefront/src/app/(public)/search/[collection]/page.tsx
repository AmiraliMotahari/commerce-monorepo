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
import { getCollection, getCollectionProducts } from "@/lib/store";
import { type RawSearchParams } from "@/lib/utils";
import { loadSearchParams } from "@/lib/search-params";
import { toStoreFilters, collectAttributes } from "@/lib/facets";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

const PAGE_SIZE = 12;

export async function generateMetadata(props: {
  params: Promise<{ collection: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const collection = await getCollection(params.collection);

  if (!collection) return notFound();

  return {
    title: collection.seo?.title || collection.title,
    description:
      collection.seo?.description ||
      collection.description ||
      `${collection.title} products`,
  };
}

function CategorySkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className="flex flex-col gap-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-full" />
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

async function CategoryCrumb({ params }: { params: Promise<{ collection: string }> }) {
  const { collection: collectionHandle } = await params;
  const collection = await getCollection(collectionHandle);
  if (!collection) return notFound();

  return (
    <BreadcrumbItem>
      <BreadcrumbPage>{collection.title}</BreadcrumbPage>
    </BreadcrumbItem>
  );
}

async function CategoryContent({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string }>;
  searchParams?: Promise<RawSearchParams>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const { collection: collectionHandle } = await params;
  const collection = await getCollection(collectionHandle);

  if (!collection) return notFound();

  const rawParams = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => rawParams.append(key, v));
    else rawParams.set(key, value);
  }

  const state = await loadSearchParams(resolvedSearchParams);
  const sort = state.sort === "featured" ? null : state.sort;
  const { sortKey, reverse } = sorting.find((item) => item.slug === sort) || defaultSort;
  const filters = toStoreFilters(state);

  const allMatching = await getCollectionProducts({
    collection: collectionHandle,
    sortKey,
    reverse,
    filters,
  });
  const allInCategory = await getCollectionProducts({ collection: collectionHandle });
  const attributes = collectAttributes(allInCategory);

  const pageCount = Math.max(1, Math.ceil(allMatching.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, state.page), pageCount);
  const products = allMatching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pathname = `/search/${collectionHandle}`;

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">{collection.title}</h1>
        {collection.description ? (
          <p className="mt-1 text-muted-foreground">{collection.description}</p>
        ) : null}
      </div>

      <div className="md:hidden"><Search /></div>
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <Suspense fallback={null}>
            <ProductFilters attributes={attributes} />
          </Suspense>
        </aside>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {allMatching.length} {allMatching.length === 1 ? "product" : "products"}
            </p>
            <SortDropdown />
          </div>

          {products.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-12 text-center">
              <h2 className="text-xl font-semibold">No products found</h2>
              <p className="text-sm text-muted-foreground">
                There are no products in this category matching your filters.
              </p>
              {Object.keys(filters).length > 0 || sort ? (
                <Link href={pathname} className="text-sm underline">
                  Clear all filters
                </Link>
              ) : (
                <Link href="/search" className="text-sm underline">
                  Browse all products
                </Link>
              )}
            </div>
          ) : (
            <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              <ProductGridItems products={products} />
            </Grid>
          )}

          <Pagination
            pathname={pathname}
            searchParams={rawParams}
            page={page}
            pageCount={pageCount}
          />
        </div>
      </div>
    </>
  );
}

export default function CategoryPage(props: {
  params: Promise<{ collection: string }>;
  searchParams?: Promise<RawSearchParams>;
}) {
  return (
    <div className="flex flex-col gap-6 py-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/search">All Products</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <Suspense fallback={<BreadcrumbItem aria-hidden="true"><span className="text-muted-foreground">…</span></BreadcrumbItem>}>
            <CategoryCrumb params={props.params} />
          </Suspense>
        </BreadcrumbList>
      </Breadcrumb>

      <Suspense fallback={<CategorySkeleton />}>
        <CategoryContent params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
