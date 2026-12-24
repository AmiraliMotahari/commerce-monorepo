import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  BoxesIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";

import { Button } from "@shop/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shop/ui/components/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@shop/ui/components/empty";
import { Input } from "@shop/ui/components/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@shop/ui/components/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@shop/ui/components/table";

import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { StockIndicator } from "@/components/shared/stock-indicator";
import { listCategories, listProducts } from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";
import { formatAmount, shortId } from "@/lib/format";
import {
  parseOptionalText,
  parsePageNumber,
  parseUuidParam,
  searchParamValue,
} from "@/lib/search-params";

const PAGE_SIZE = 20;

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <ProductsPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductsPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const page = parsePageNumber(searchParamValue(params.page));
  const search = parseOptionalText(params.q, 100);
  const categoryId = parseUuidParam(params.category);

  const [categoriesResult, productsResult] = await Promise.all([
    listCategories(session.sessionKey),
    listProducts(session.sessionKey, {
      page,
      pageSize: PAGE_SIZE,
      search,
      categoryId,
    }),
  ]);

  const categories = unwrapServiceResult(categoriesResult);
  const result = unwrapServiceResult(productsResult);
  const products = result.items ?? [];
  const categoryNames = new Map(
    categories.map((category) => [
      category.id,
      category.name || "Unnamed category",
    ]),
  );
  const activeCategory = categoryId
    ? categories.find((category) => category.id === categoryId)
    : undefined;
  const hasFilters = Boolean(search || categoryId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Browse the catalog, adjust pricing and stock, and open any product to manage variants and imagery."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/products/new?type=structured">
                <PlusIcon />
                Structured product
              </Link>
            </Button>
            <Button asChild>
              <Link href="/products/new">
                <PlusIcon />
                New product
              </Link>
            </Button>
          </>
        }
      />

      <form
        method="get"
        action="/products"
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="relative w-full sm:max-w-xs">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={search ?? ""}
            placeholder="Search products"
            aria-label="Search products"
            className="h-9 bg-card pl-8 md:text-sm"
            maxLength={100}
          />
        </div>

        <NativeSelect
          name="category"
          defaultValue={categoryId ?? ""}
          aria-label="Filter by category"
          className="w-full sm:w-56 [&_select]:h-9 [&_select]:bg-card [&_select]:md:text-sm"
        >
          <NativeSelectOption value="">All categories</NativeSelectOption>
          {categories.map((category) => (
            <NativeSelectOption key={category.id} value={category.id}>
              {category.name || "Unnamed category"}
            </NativeSelectOption>
          ))}
        </NativeSelect>

        <div className="flex items-center gap-2">
          <Button type="submit" variant="secondary" className="h-9">
            <FilterIcon />
            Filter
          </Button>
          {hasFilters ? (
            <Button asChild variant="ghost" className="h-9">
              <Link href="/products">
                <XIcon />
                Clear
              </Link>
            </Button>
          ) : null}
        </div>
      </form>

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b border-border/80 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Catalog</CardTitle>
              <CardDescription className="mt-1">
                {activeCategory
                  ? `Filtered to ${activeCategory.name || "Unnamed category"}`
                  : "All categories"}
                {search ? ` · Search: “${search}”` : ""}
              </CardDescription>
            </div>
            <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium tabular-nums text-muted-foreground">
              {result.total_count} total
            </span>
          </div>
        </CardHeader>

        <CardContent className="px-0">
          {products.length === 0 ? (
            <Empty className="border-0 py-14">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BoxesIcon />
                </EmptyMedia>
                <EmptyTitle>
                  {hasFilters
                    ? "No products match these filters"
                    : "No products yet"}
                </EmptyTitle>
                <EmptyDescription>
                  {hasFilters
                    ? "Try a different search term or category."
                    : "Add a simple or structured product to start filling the storefront."}
                </EmptyDescription>
              </EmptyHeader>
              {hasFilters ? (
                <Button asChild variant="outline" size="sm">
                  <Link href="/products">Clear filters</Link>
                </Button>
              ) : categories.length === 0 ? (
                <Button asChild size="sm">
                  <Link href="/categories">Create a category first</Link>
                </Button>
              ) : (
                <Button asChild size="sm">
                  <Link href="/products/new">
                    <PlusIcon />
                    New product
                  </Link>
                </Button>
              )}
            </Empty>
          ) : (
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead className="px-5">Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead className="w-10 px-3" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="px-5">
                      <Link
                        href={`/products/${product.id}`}
                        className="block max-w-64 truncate font-medium hover:underline"
                      >
                        {product.name || "Unnamed product"}
                      </Link>
                      <p
                        className="mt-0.5 font-mono text-[11px] text-muted-foreground"
                        title={product.id}
                      >
                        {shortId(product.id, 12)}
                      </p>
                    </TableCell>
                    <TableCell className="max-w-44 truncate text-sm text-muted-foreground">
                      {categoryNames.get(product.category_id) ??
                        shortId(product.category_id, 8)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatAmount(product.price)}
                    </TableCell>
                    <TableCell>
                      <StockIndicator stock={product.stock} />
                    </TableCell>
                    <TableCell className="px-3 text-right">
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link
                          href={`/products/${product.id}`}
                          aria-label={`Open ${product.name || "product"}`}
                        >
                          <ArrowUpRightIcon />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <PaginationBar
        basePath="/products"
        page={result.page}
        totalPages={result.total_pages}
        totalCount={result.total_count}
        hasPrevious={result.has_previous}
        hasNext={result.has_next}
        params={{ q: search, category: categoryId }}
      />
    </div>
  );
}
