"use server";

import { createReturn, verifyOrderAccess } from "@/lib/store";
import type { ReturnRequestLine } from "@/lib/store/types";
import { redirect } from "next/navigation";

export async function submitReturn(
  prevState: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string } | null> {
  const orderId = String(formData.get("orderId") ?? "");
  const token = String(formData.get("token") ?? "");

  const order = await verifyOrderAccess(orderId, token);
  if (!order) return { error: "inaccessible" };

  const reason = String(formData.get("reason") ?? "").trim();
  if (!reason) return { error: "reason" };

  const items: ReturnRequestLine[] = [];
  for (let i = 0; i < order.lines.length; i++) {
    if (formData.get(`item-${i}`) !== "on") continue;
    const line = order.lines[i]!;
    const rawQty = Number(formData.get(`qty-${i}`) ?? 0);
    const quantity = Math.floor(rawQty);
    if (!Number.isFinite(quantity) || quantity < 1) return { error: "quantity" };
    if (quantity > line.quantity) return { error: "quantity" };
    items.push({
      orderLineIndex: i,
      title: line.title,
      variantTitle: line.variantTitle,
      quantity,
      maxQuantity: line.quantity,
    });
  }

  if (items.length === 0) return { error: "no_items" };

  const created = await createReturn({
    orderId: order.id,
    accessToken: order.accessToken,
    items,
    reason,
    description: String(formData.get("description") ?? "").trim() || undefined,
  });

  redirect(`/orders/${order.id}/return/confirmation?request=${created.id}&token=${created.accessToken}`);
}
