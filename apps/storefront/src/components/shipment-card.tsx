import type { Order } from "@/lib/store/types";

export function ShipmentCard({ order }: { order: Order }) {
  const info = order.shippingInfo;
  if (!info) return null;

  const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleDateString() : undefined);
  const hasTracking = info.trackingNumber || info.trackingUrl || info.carrier || info.shippedAt || info.deliveryStatus;

  return (
    <div className="rounded-lg border p-4 text-sm">
      <h3 className="font-semibold">Shipment</h3>
      <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div><dt className="text-muted-foreground">Shipment number</dt><dd className="font-semibold">{info.shipmentNumber ?? "—"}</dd></div>
        <div><dt className="text-muted-foreground">Recipient</dt><dd>{info.recipient}</dd></div>
        <div><dt className="text-muted-foreground">Shipping method</dt><dd>{order.shippingMethod.name}</dd></div>
        <div><dt className="text-muted-foreground">Carrier</dt><dd>{info.carrier ?? "—"}</dd></div>
        <div>
          <dt className="text-muted-foreground">Tracking number</dt>
          <dd className="font-medium">
            {info.trackingNumber ? (
              info.trackingUrl ? <a href={info.trackingUrl} target="_blank" rel="noreferrer" className="underline">{info.trackingNumber}</a> : info.trackingNumber
            ) : "Not yet shipped"}
          </dd>
        </div>
        <div><dt className="text-muted-foreground">Delivery status</dt><dd className="capitalize">{info.deliveryStatus ?? order.fulfillmentStatus}</dd></div>
        <div><dt className="text-muted-foreground">Shipped</dt><dd>{fmt(info.shippedAt) ?? "—"}</dd></div>
        <div><dt className="text-muted-foreground">Delivered</dt><dd>{fmt(info.deliveredAt) ?? "—"}</dd></div>
        <div className="sm:col-span-2"><dt className="text-muted-foreground">Estimated delivery</dt><dd>{info.deliveryEstimate ?? order.shippingMethod.eta ?? "—"}</dd></div>
      </dl>
      {!hasTracking ? (
        <p className="mt-3 text-xs text-muted-foreground">No tracking number yet. We&apos;ll share it once shipped. No live tracking is provided here.</p>
      ) : null}
    </div>
  );
}
