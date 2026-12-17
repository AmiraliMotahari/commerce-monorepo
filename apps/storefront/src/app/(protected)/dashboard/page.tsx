"use client";

import { Button } from "@shop/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@shop/ui/components/card";
import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Order } from "@/lib/store/types";
import { myOrders } from "./orders/actions";

export default function DashboardPage() {
  const { session } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    let active = true;
    const email = session?.user.email;
    if (!email) return;
    myOrders(email).then((list) => { if (active) setOrders(list); });
    return () => { active = false; };
  }, [session?.user.email]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back{session?.user.name ? `, ${session.user.name}` : ""}.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card><CardHeader><CardTitle>Orders</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{orders.length}</p><Button asChild variant="outline" className="mt-2"><Link href="/dashboard/orders">View orders</Link></Button></CardContent></Card>
        <Card><CardHeader><CardTitle>Profile</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground">{session?.user.email}</p><Button asChild variant="outline" className="mt-2"><Link href="/dashboard/profile">Manage profile</Link></Button></CardContent></Card>
      </div>
    </div>
  );
}
