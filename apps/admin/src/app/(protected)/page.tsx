import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  BoxesIcon,
  ClipboardListIcon,
  PlusIcon,
  TagsIcon,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@shop/ui/components/table";

import { PageLoading } from "@/components/shared/page-loading";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { PageHeader } from "@/components/shared/page-header";
import { listAdminOrders, listCategories, listProducts } from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";
import { formatAmount, formatDateTime, shortId } from "@/lib/format";

export default function OverviewPage() {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <OverviewPageContent />
    </Suspense>
  );
}

async function OverviewPageContent() {
  const session = await requireAdmin();
  const [categoriesResult, productsResult, ordersResult] = await Promise.all([
    listCategories(session.sessionKey),
    listProducts(session.sessionKey, { page: 1, pageSize: 1 }),
    listAdminOrders(session.sessionKey, { page: 1, pageSize: 6 }),
  ]);

  const categories = unwrapServiceResult(categoriesResult);
  const productResult = unwrapServiceResult(productsResult);
  const orderResult = unwrapServiceResult(ordersResult);
  const recentOrders = orderResult.items ?? [];
  const categoryNames = new Map(
    categories.map((category) => [
      category.id,
      category.name || "Unnamed category",
    ]),
  );

  return (
    <div className="space-y-7">
      <PageHeader
        title="Overview"
        description="A live readout of the catalog and the latest orders moving through the store."
        actions={
          <Button asChild>
            <Link href="/products/new">
              <PlusIcon />
              New product
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card className="bg-card/90">
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide">
              <BoxesIcon className="size-3.5 text-primary" />
              Products
            </CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums tracking-tight">
              {productResult.total_count}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Across the catalog</span>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              Browse
              <ArrowUpRightIcon className="size-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-card/90">
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide">
              <TagsIcon className="size-3.5 text-primary" />
              Categories
            </CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums tracking-tight">
              {categories.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Catalog groupings</span>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              Manage
              <ArrowUpRightIcon className="size-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-card/90 sm:col-span-2 xl:col-span-1">
          <CardHeader className="pb-1">
            <CardDescription className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide">
              <ClipboardListIcon className="size-3.5 text-primary" />
              Orders
            </CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums tracking-tight">
              {orderResult.total_count}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between text-xs text-muted-foreground">
            <span>All recorded orders</span>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              Open queue
              <ArrowUpRightIcon className="size-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="border-b border-border/80 px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Recent orders</CardTitle>
                <CardDescription className="mt-1">
                  The six most recent orders in the system.
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/orders">
                  View all
                  <ArrowUpRightIcon />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="px-0">
            {recentOrders.length === 0 ? (
              <Empty className="border-0 py-12">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ClipboardListIcon />
                  </EmptyMedia>
                  <EmptyTitle>No orders yet</EmptyTitle>
                  <EmptyDescription>
                    Orders will appear here as customers check out.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="px-5">Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="hidden px-5 sm:table-cell">
                      Placed
                    </TableHead>
                    <TableHead className="w-10 px-3" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="px-5 font-medium">
                        <Link
                          href={`/orders/${order.id}`}
                          className="font-mono text-xs hover:underline"
                          title={order.id}
                        >
                          {shortId(order.id, 12)}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <OrderStatusBadge status={order.status} />
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatAmount(order.total)}
                      </TableCell>
                      <TableCell className="hidden px-5 text-xs text-muted-foreground sm:table-cell">
                        {formatDateTime(order.created_at)}
                      </TableCell>
                      <TableCell className="px-3 text-right">
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link
                            href={`/orders/${order.id}`}
                            aria-label={`Open order ${shortId(order.id, 8)}`}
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

        <Card>
          <CardHeader>
            <CardTitle>Catalog shortcuts</CardTitle>
            <CardDescription>
              Jump into categories and their schema workspaces.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {categories.length === 0 ? (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <TagsIcon />
                  </EmptyMedia>
                  <EmptyTitle>Set up categories first</EmptyTitle>
                  <EmptyDescription>
                    Products and schema versions are organized by category.
                  </EmptyDescription>
                </EmptyHeader>
                <Button asChild size="sm">
                  <Link href="/categories">
                    <PlusIcon />
                    Create category
                  </Link>
                </Button>
              </Empty>
            ) : (
              <div className="divide-y divide-border/80">
                {categories.slice(0, 8).map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {categoryNames.get(category.id)}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {shortId(category.id, 12)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          href={`/schemas?category=${category.id}`}
                          aria-label={`Open schemas for ${category.name || "category"}`}
                        >
                          Schemas
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
                {categories.length > 8 ? (
                  <p className="pt-3 text-xs text-muted-foreground">
                    + {categories.length - 8} more in Categories
                  </p>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
