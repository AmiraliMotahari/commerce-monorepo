"use server";

import { findOrderByReferenceAndEmail } from "@/lib/store";
import { redirect } from "next/navigation";

export async function lookupOrder(
  prevState: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string } | null> {
  const reference = String(formData.get("reference") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();

  if (!reference || !email) {
    return { error: "invalid" };
  }
  if (!email.includes("@")) {
    return { error: "invalid" };
  }

  const order = await findOrderByReferenceAndEmail(reference, email);

  // do not reveal whether the order number or email is wrong
  if (!order) {
    return { error: "not_found" };
  }

  redirect(`/orders/${order.id}?token=${order.accessToken}`);
}
