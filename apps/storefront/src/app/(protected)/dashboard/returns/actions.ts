"use server";

import { getReturnsForEmail } from "@/lib/store";
import type { ReturnRequest } from "@/lib/store/types";

export async function myReturns(email: string): Promise<ReturnRequest[]> {
  if (!email) return [];
  return getReturnsForEmail(email);
}
