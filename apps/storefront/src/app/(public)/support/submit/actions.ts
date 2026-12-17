"use server";

import { ALLOWED_ATTACHMENT_TYPES, MAX_ATTACHMENT_BYTES, TICKET_CATEGORIES } from "@/lib/constants";
import { createTicket } from "@/lib/store";
import type { Attachment, TicketCategory } from "@/lib/store/types";
import { redirect } from "next/navigation";

const CATEGORY_IDS = TICKET_CATEGORIES.map((c) => c.id);

function readAttachments(formData: FormData, key: string): Attachment[] {
  const out: Attachment[] = [];
  for (const entry of formData.getAll(key)) {
    if (entry instanceof File && entry.size > 0) {
      if (entry.size <= MAX_ATTACHMENT_BYTES && ALLOWED_ATTACHMENT_TYPES.includes(entry.type)) {
        out.push({ name: entry.name, type: entry.type, size: entry.size });
      }
    }
  }
  return out;
}

export async function submitTicket(prevState: { error?: string } | null, formData: FormData): Promise<{ error?: string } | null> {
  const customerName = String(formData.get("name") ?? "").trim();
  const customerEmail = String(formData.get("email") ?? "").trim();
  const orderReference = String(formData.get("orderReference") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!customerName) return { error: "name" };
  if (!customerEmail || !customerEmail.includes("@")) return { error: "email" };
  if (!subject) return { error: "subject" };
  if (!message) return { error: "message" };
  if (!CATEGORY_IDS.includes(category as TicketCategory)) return { error: "category" };

  const attachments = readAttachments(formData, "attachments");

  const ticket = await createTicket({
    customerName,
    customerEmail,
    orderReference: orderReference || undefined,
    subject,
    category: category as TicketCategory,
    message,
    attachments,
  });

  redirect(`/support/ticket/${ticket.id}?token=${ticket.accessToken}`);
}
