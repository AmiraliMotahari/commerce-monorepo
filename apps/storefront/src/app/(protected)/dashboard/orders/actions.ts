"use server";

import { getOrdersForEmail } from "@/lib/store";
import type { Order } from "@/lib/store/types";

export async function myOrders(email: string): Promise<Order[]> {
  if (!email) return [];
  return getOrdersForEmail(email);
}
