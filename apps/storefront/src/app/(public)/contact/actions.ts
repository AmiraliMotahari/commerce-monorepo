"use server";

import { createTicket } from "@/lib/store";

export async function submitContact(prevState: { error?: string } | null, formData: FormData): Promise<{ error?: string; ok?: boolean } | null> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!name) return { error: "name" };
  if (!email || !email.includes("@")) return { error: "email" };
  if (!subject) return { error: "subject" };
  if (!message) return { error: "message" };

  // reuse support ticketing; no email is actually sent in this demo
  await createTicket({ customerName: name, customerEmail: email, subject, category: "general_inquiry", message });

  return { ok: true };
}
