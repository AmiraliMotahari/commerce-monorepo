"use client";

import { Button } from "@shop/ui/components/button";
import { useAuth } from "@/lib/auth";
import type { Order } from "@/lib/store/types";
import Link from "next/link";
import { useEffect, useState } from "react";
import { myOrders } from "./actions";
import { ShipmentCard } from "@/components/shipment-card";

const money = (amount: string, currencyCode: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode }).format(Number(amount));

export default function OrdersPage() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    let active = true;
    const email = session?.user.email;
    if (!email) return;
    myOrders(email).then((list) => { if (active) setOrders(list); });
    return () => { active = false; };
  }, [session?.user.email]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Orders</h1>

      {orders === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : orders.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">When you place an order it will appear here.</p>
          <Button asChild className="mt-4"><Link href="/search">Start shopping</Link></Button>
        </div>
      ) : (
        <ul className="divide-y rounded-lg border">
          {orders.map((order) => (
            <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{order.id}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString()} · {order.lines.reduce((n, l) => n + l.quantity, 0)} items · {order.status}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{order.paymentStatus} · {order.fulfillmentStatus}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">{money(order.total.amount, order.total.currencyCode)}</span>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/orders/${order.id}?token=${order.accessToken}`}>View</Link>
                </Button>
              </div>
              {order.shippingInfo?.shipmentNumber || order.shippingInfo?.trackingNumber ? (
                <div className="w-full"><ShipmentCard order={order} /></div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
