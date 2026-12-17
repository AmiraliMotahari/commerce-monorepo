"use server";

import { ALLOWED_ATTACHMENT_TYPES, MAX_ATTACHMENT_BYTES } from "@/lib/constants";
import { addTicketMessage, verifyTicketAccess } from "@/lib/store";
import type { Attachment } from "@/lib/store/types";
import { revalidatePath } from "next/cache";

export async function addReply(prevState: { error?: string } | null, formData: FormData): Promise<{ error?: string } | null> {
  const id = String(formData.get("id") ?? "");
  const token = String(formData.get("token") ?? "");
  const body = String(formData.get("message") ?? "").trim();

  const ticket = await verifyTicketAccess(id, token);
  if (!ticket) return { error: "inaccessible" };
  if (ticket.status === "closed") return { error: "closed" };
  if (!body) return { error: "message" };

  const attachments: Attachment[] = [];
  for (const entry of formData.getAll("attachments")) {
    if (entry instanceof File && entry.size > 0 && entry.size <= MAX_ATTACHMENT_BYTES && ALLOWED_ATTACHMENT_TYPES.includes(entry.type)) {
      attachments.push({ name: entry.name, type: entry.type, size: entry.size });
    }
  }

  await addTicketMessage(id, { body, attachments }, "customer");
  revalidatePath(`/support/ticket/${id}`);
  return null;
}
