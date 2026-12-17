import { BANK_TRANSFER_INSTRUCTIONS } from "@/lib/constants";
import { verifyOrderAccess } from "@/lib/store";
import type { Order } from "@/lib/store/types";
import { Button } from "@shop/ui/components/button";
import { CheckCircle2Icon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = { title: 'Order confirmed', description: 'Your order was received.', robots: { index: false, follow: false } };


const money = (amount: string, currencyCode: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode }).format(Number(amount));

const paymentLabel = (status: Order["paymentStatus"]) =>
  status === "paid" ? "Paid" : status === "unpaid" ? "Unpaid" : "Payment pending";

export default async function CheckoutSuccessPage(props: {
  searchParams?: Promise<{ order?: string; token?: string }>;
}) {
  const searchParams = await props.searchParams;
  const order = searchParams?.order
    ? await verifyOrderAccess(searchParams.order, searchParams.token)
    : undefined;

  if (!order) return notFound();

  const paid = order.paymentStatus === "paid";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex items-center gap-3">
        <CheckCircle2Icon className="h-8 w-8 text-green-600" />
        <h1 className="text-3xl font-bold">Order received</h1>
      </div>
      <p className="mt-3 text-muted-foreground">
        Thanks! We&apos;ve received your order.{" "}
        {paid
          ? "Payment was successful."
          : order.paymentMethod === "bank_transfer"
            ? "Awaiting bank transfer."
            : order.paymentMethod === "cash_on_delivery"
              ? "Pay on delivery."
              : "Payment is pending confirmation."}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border p-4 text-sm">
        <div><dt className="text-muted-foreground">Order reference</dt><dd className="font-semibold">{order.id}</dd></div>
        <div><dt className="text-muted-foreground">Order date</dt><dd>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.createdAt))}</dd></div>
        <div><dt className="text-muted-foreground">Payment status</dt><dd>{paymentLabel(order.paymentStatus)}</dd></div>
        <div><dt className="text-muted-foreground">Fulfillment</dt><dd className="capitalize">{order.fulfillmentStatus}</dd></div>
        <div><dt className="text-muted-foreground">Payment method</dt><dd>{order.paymentMethod.replace(/_/g, " ")}</dd></div>
        <div><dt className="text-muted-foreground">Shipping method</dt><dd>{order.shippingMethod.name}{order.shippingMethod.eta ? `, ${order.shippingMethod.eta}` : ""}</dd></div>
      </dl>

      {order.paymentMethod === "bank_transfer" && order.paymentStatus !== "paid" ? (
        <div className="mt-4 rounded-lg border bg-muted p-4 text-sm">
          <h2 className="font-semibold">Bank transfer instructions</h2>
          <p className="mt-1">{BANK_TRANSFER_INSTRUCTIONS}</p>
          <p className="mt-2 text-muted-foreground">Reference: {order.id}. Amount due: {money(order.total.amount, order.total.currencyCode)}</p>
        </div>
      ) : null}

      <h2 className="mt-8 text-lg font-semibold">Customer contact</h2>
      <p className="text-sm text-muted-foreground">{order.contact.email}{order.contact.phone ? `, ${order.contact.phone}` : ""}</p>

      <h2 className="mt-6 text-lg font-semibold">Shipping address</h2>
      <AddressBlock address={order.shippingAddress} />

      <h2 className="mt-6 text-lg font-semibold">Billing address</h2>
      <AddressBlock address={order.billingAddress} />

      <h2 className="mt-8 text-lg font-semibold">Purchased products</h2>
      <ul className="mt-2 divide-y rounded-lg border text-sm">
        {order.lines.map((line, i) => (
          <li key={i} className="flex justify-between gap-4 p-3">
            <span>
              {line.title} {line.variantTitle !== DEFAULT_VARIANT ? `(${line.variantTitle})` : ""} × {line.quantity}
            </span>
            <span>{money(line.totalPrice.amount, line.totalPrice.currencyCode)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 space-y-1 rounded-lg border p-4 text-sm">
        <Row label="Subtotal" value={money(order.subtotal.amount, order.currencyCode)} />
        {order.discountCode ? <Row label={`Discount (${order.discountCode})`} value={`-${money(order.discount.amount, order.currencyCode)}`} /> : null}
        <Row label="Shipping" value={money(order.shipping.amount, order.currencyCode)} />
        <Row label="Tax" value={money(order.tax.amount, order.currencyCode)} />
        <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{money(order.total.amount, order.currencyCode)} {order.currencyCode}</span></div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild><Link href={`/orders/${order.id}?token=${order.accessToken}`}>View order details</Link></Button>
        <Button asChild variant="outline"><Link href="/order-lookup">Order lookup</Link></Button>
        <Button asChild><Link href="/">Back to store</Link></Button>
        <Button asChild variant="outline"><Link href="/search">Continue shopping</Link></Button>
        <Button asChild variant="ghost"><Link href="/support">Contact support</Link></Button>
      </div>
    </div>
  );
}

const DEFAULT_VARIANT = "Default Title";

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><span>{label}</span><span>{value}</span></div>;
}

function AddressBlock({ address }: { address: Order["shippingAddress"] }) {
  return (
    <address className="not-italic text-sm text-muted-foreground">
      <p>{address.name}</p>
      <p>{address.address1}</p>
      {address.address2 ? <p>{address.address2}</p> : null}
      <p>{[address.postalCode, address.city].filter(Boolean).join(" ")}</p>
      {address.region ? <p>{address.region}</p> : null}
      <p>{address.country}</p>
      {address.phone ? <p>{address.phone}</p> : null}
    </address>
  );
}
