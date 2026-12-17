import { revalidate } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(): Promise<NextResponse> {
  return revalidate();
}
