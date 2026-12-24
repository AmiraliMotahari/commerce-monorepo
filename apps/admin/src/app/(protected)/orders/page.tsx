import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRightIcon, ClipboardListIcon } from "lucide-react";

import { Button } from "@shop/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import { PageHeader } from "@/components/shared/page-header";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { listAdminOrders } from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";
import { formatAmount, formatDateTime, shortId } from "@/lib/format";
import {
  parsePageNumber,
  searchParamValue,
} from "@/lib/search-params";

const PAGE_SIZE = 20;

export default function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <OrdersPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OrdersPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const page = parsePageNumber(searchParamValue(params.page));
  const result = unwrapServiceResult(
    await listAdminOrders(session.sessionKey, {
      page,
      pageSize: PAGE_SIZE,
    }),
  );
  const orders = result.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Review incoming orders and keep fulfillment status current."
      />

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b border-border/80 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Order queue</CardTitle>
              <CardDescription className="mt-1">
                Most recent orders first
              </CardDescription>
            </div>
            <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium tabular-nums text-muted-foreground">
              {result.total_count} total
            </span>
          </div>
        </CardHeader>

        <CardContent className="px-0">
          {orders.length === 0 ? (
            <Empty className="border-0 py-14">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ClipboardListIcon />
                </EmptyMedia>
                <EmptyTitle>
                  {result.total_count === 0
                    ? "No orders yet"
                    : "No orders on this page"}
                </EmptyTitle>
                <EmptyDescription>
                  {result.total_count === 0
                    ? "Once customers check out, new orders will show up here."
                    : "Go back to the first page to see existing orders."}
                </EmptyDescription>
              </EmptyHeader>
              {result.total_count > 0 && page > 1 ? (
                <Button asChild variant="outline" size="sm">
                  <Link href="/orders">Back to first page</Link>
                </Button>
              ) : null}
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
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="px-5 font-medium">
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-mono text-xs hover:underline"
                        title={order.id}
                      >
                        {shortId(order.id, 14)}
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

      <PaginationBar
        basePath="/orders"
        page={result.page}
        totalPages={result.total_pages}
        totalCount={result.total_count}
        hasPrevious={result.has_previous}
        hasNext={result.has_next}
      />
    </div>
  );
}
