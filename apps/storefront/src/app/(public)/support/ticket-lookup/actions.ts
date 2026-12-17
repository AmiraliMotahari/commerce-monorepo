"use server";

import { findTicketByEmail } from "@/lib/store";
import { redirect } from "next/navigation";

export async function lookupTicket(prevState: { error?: string } | null, formData: FormData): Promise<{ error?: string } | null> {
  const reference = String(formData.get("reference") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();

  if (!reference || !email || !email.includes("@")) return { error: "invalid" };

  const ticket = await findTicketByEmail(reference, email);
  if (!ticket) return { error: "not_found" };

  redirect(`/support/ticket/${ticket.id}?token=${ticket.accessToken}`);
}
