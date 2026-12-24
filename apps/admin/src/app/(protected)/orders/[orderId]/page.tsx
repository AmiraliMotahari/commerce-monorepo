import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MapPinIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@shop/ui/components/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@shop/ui/components/table";

import { OrderStatusForm } from "@/components/orders/order-status-form";
import { PageLoading } from "@/components/shared/page-loading";
import { BackLink } from "@/components/shared/back-link";
import { PageHeader } from "@/components/shared/page-header";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { uuidSchema } from "@/lib/api/schemas";
import { getAdminOrder } from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";
import {
  formatAmount,
  formatDateTime,
  shortId,
} from "@/lib/format";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <OrderDetailPageContent params={params} />
    </Suspense>
  );
}

async function OrderDetailPageContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const session = await requireAdmin();
  const { orderId } = await params;
  const id = uuidSchema.safeParse(orderId);
  if (!id.success) notFound();

  const orderResult = await getAdminOrder(session.sessionKey, id.data);
  if (!orderResult.success && orderResult.errorCode === "NOT_FOUND") {
    notFound();
  }
  const order = unwrapServiceResult(orderResult);
  const items = order.items ?? [];
  const address = order.shipping_address;
  const addressLines = [
    address?.recipient,
    address?.line,
    [address?.city, address?.postal_code].filter(Boolean).join(" "),
  ].filter((line): line is string => Boolean(line && line.trim()));

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <BackLink href="/orders">Orders</BackLink>
        <PageHeader
          title={`Order ${shortId(order.id, 12)}`}
          description={`Placed ${formatDateTime(order.created_at)}`}
          actions={<OrderStatusBadge status={order.status} />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="border-b border-border/80 px-5 py-4">
            <CardTitle>Items</CardTitle>
            <CardDescription>
              {items.length} line item{items.length === 1 ? "" : "s"} recorded
              on this order.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {items.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                No line items are attached to this order.
              </p>
            ) : (
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow>
                    <TableHead className="px-5">Product</TableHead>
                    <TableHead>Variant</TableHead>
                    <TableHead className="text-right">Unit price</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="px-5 text-right">Line total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item, index) => (
                    <TableRow key={`${item.variant_id}-${index}`}>
                      <TableCell className="px-5">
                        <p className="max-w-56 truncate font-medium">
                          {item.name || "Unnamed product"}
                        </p>
                        <p
                          className="mt-0.5 font-mono text-[11px] text-muted-foreground"
                          title={item.product_id}
                        >
                          {shortId(item.product_id, 12)}
                        </p>
                      </TableCell>
                      <TableCell
                        className="font-mono text-[11px] text-muted-foreground"
                        title={item.variant_id}
                      >
                        {shortId(item.variant_id, 10)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatAmount(item.unit_price)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="px-5 text-right font-medium tabular-nums">
                        {formatAmount(item.unit_price * item.quantity)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
          <CardFooter className="justify-between py-4">
            <span className="text-sm text-muted-foreground">Order total</span>
            <span className="text-base font-semibold tabular-nums">
              {formatAmount(order.total)}
            </span>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
              <CardDescription>
                Move the order through fulfillment.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OrderStatusForm orderId={order.id} status={order.status} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPinIcon className="size-4 text-muted-foreground" />
                Shipping address
              </CardTitle>
            </CardHeader>
            <CardContent>
              {addressLines.length > 0 ? (
                <address className="space-y-1 text-sm not-italic leading-6">
                  {addressLines.map((line, index) => (
                    <p
                      key={`${line}-${index}`}
                      className={
                        index === 0
                          ? "font-medium text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {line}
                    </p>
                  ))}
                </address>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No shipping address was recorded for this order.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order record</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted-foreground">Order ID</dt>
                  <dd className="break-all text-right font-mono text-xs">
                    {order.id}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Placed</dt>
                  <dd className="text-right">
                    {formatDateTime(order.created_at)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Total</dt>
                  <dd className="text-right font-medium tabular-nums">
                    {formatAmount(order.total)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
