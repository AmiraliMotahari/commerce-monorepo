
export const metadata = { title: 'Order', description: 'Your order details, shipping, payment, and history.' };
import { Button } from "@shop/ui/components/button";
import { verifyOrderAccess } from "@/lib/store";
import type { Order } from "@/lib/store/types";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShipmentCard } from "@/components/shipment-card";

const money = (amount: string, currencyCode: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode }).format(Number(amount));

const humanize = (s: string) => s.replace(/_/g, " ");

const canRequestReturn = (order: Order) =>
  order.lines.length > 0 && order.fulfillmentStatus !== "cancelled" && order.status !== "closed";

export default async function OrderDetailsPage(props: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ token?: string }>;
}) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const order = await verifyOrderAccess(id, searchParams?.token);

  if (!order) return notFound();

  const token = order.accessToken;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Order {order.id}</h1>

      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border p-4 text-sm sm:grid-cols-3">
        <div><dt className="text-muted-foreground">Order number</dt><dd className="font-semibold">{order.id}</dd></div>
        <div><dt className="text-muted-foreground">Order date</dt><dd>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(order.createdAt))}</dd></div>
        <div><dt className="text-muted-foreground">Order status</dt><dd className="capitalize">{humanize(order.status)}</dd></div>
        <div><dt className="text-muted-foreground">Payment status</dt><dd className="capitalize">{humanize(order.paymentStatus)}</dd></div>
        <div><dt className="text-muted-foreground">Fulfillment</dt><dd className="capitalize">{humanize(order.fulfillmentStatus)}</dd></div>
        <div><dt className="text-muted-foreground">Currency</dt><dd>{order.currencyCode}</dd></div>
      </dl>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Ordered products</h2>
        <ul className="mt-2 divide-y rounded-lg border text-sm">
          {order.lines.map((line, i) => (
            <li key={i} className="flex justify-between gap-4 p-3">
              <span>
                {line.title} {line.variantTitle && line.variantTitle !== "Default Title" ? `(${line.variantTitle})` : ""} × {line.quantity}
                <span className="block text-xs text-muted-foreground">Unit {money(line.unitPrice.amount, line.unitPrice.currencyCode)}</span>
              </span>
              <span>{money(line.totalPrice.amount, line.totalPrice.currencyCode)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Financial information</h2>
        <div className="mt-2 space-y-1 rounded-lg border p-4 text-sm">
          <Row label="Subtotal" value={money(order.subtotal.amount, order.currencyCode)} />
          <Row label="Discounts" value={`-${money(order.discount.amount, order.currencyCode)}`} />
          <Row label="Taxes" value={money(order.tax.amount, order.currencyCode)} />
          <Row label="Shipping" value={money(order.shipping.amount, order.currencyCode)} />
          <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{money(order.total.amount, order.currencyCode)} {order.currencyCode}</span></div>
        </div>
      </section>

      <section className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold">Shipping</h2>
          <p className="mt-1 text-sm text-muted-foreground">{order.shippingMethod.name}{order.shippingMethod.eta ? `, ${order.shippingMethod.eta}` : ""}</p>
          <div className="mt-3"><ShipmentCard order={order} /></div>
          <Address address={order.shippingAddress} />
          {order.shippingInfo?.trackingNumber ? (
            <p className="mt-2 text-sm">
              Tracking: {order.shippingInfo.carrier ? `${order.shippingInfo.carrier} ` : ""}
              {order.shippingInfo.trackingUrl ? (
                <a href={order.shippingInfo.trackingUrl} className="underline">{order.shippingInfo.trackingNumber}</a>
              ) : (
                order.shippingInfo.trackingNumber
              )}
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">No tracking number yet. We&apos;ll share it once shipped. We don&apos;t provide live tracking here.</p>
          )}
          {order.shippingInfo?.shippedAt ? <p className="text-xs text-muted-foreground">Shipped {new Date(order.shippingInfo.shippedAt).toLocaleDateString()}</p> : null}
          {order.shippingMethod.eta ? <p className="text-xs text-muted-foreground">Estimated delivery: {order.shippingMethod.eta}</p> : null}
        </div>
        <div>
          <h2 className="text-lg font-semibold">Payment</h2>
          <p className="mt-1 text-sm text-muted-foreground">{humanize(order.paymentMethod)}</p>
          <p className="text-sm text-muted-foreground capitalize">{humanize(order.paymentStatus)}</p>
          {order.paymentMethod === "bank_transfer" && order.paymentStatus !== "paid" ? (
            <p className="mt-2 text-xs text-muted-foreground">Awaiting bank transfer. Reference {order.id}. See order confirmation for transfer instructions.</p>
          ) : null}
          {order.paymentMethod === "cash_on_delivery" ? (
            <p className="mt-2 text-xs text-muted-foreground">Pay the courier on delivery.</p>
          ) : null}
          <h2 className="mt-4 text-lg font-semibold">Billing address</h2>
          <Address address={order.billingAddress} />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Order history</h2>
        <ol className="mt-3 space-y-3 border-l pl-4 text-sm">
          {order.events.map((event, i) => (
            <li key={i}>
              <p className="font-medium">{event.label}</p>
              <p className="text-xs text-muted-foreground">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(event.at))}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        {canRequestReturn(order) ? (
          <Button asChild><Link href={`/orders/${order.id}/return?token=${token}`}>Request return</Link></Button>
        ) : null}
        <Button asChild variant="outline"><Link href="/support">Contact support</Link></Button>
        <Button asChild variant="ghost"><Link href="/">Return to store</Link></Button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><span>{label}</span><span>{value}</span></div>;
}

function Address({ address }: { address: Order["shippingAddress"] }) {
  return (
    <address className="not-italic text-sm text-muted-foreground">
      <p>{address.name}</p>
      <p>{address.address1}</p>
      {address.address2 ? <p>{address.address2}</p> : null}
      <p>{[address.postalCode, address.city].filter(Boolean).join(" ")}</p>
      {address.region ? <p>{address.region}</p> : null}
      <p>{address.country}</p>
    </address>
  );
}
