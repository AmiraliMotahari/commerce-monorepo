"use server";

import { getTicketsForEmail } from "@/lib/store";
import type { SupportTicket } from "@/lib/store/types";

export async function myTickets(email: string): Promise<SupportTicket[]> {
  if (!email) return [];
  return getTicketsForEmail(email);
}
