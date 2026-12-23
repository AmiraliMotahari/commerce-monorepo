import "server-only";

import { redirect } from "next/navigation";

import { readAdminSession, type AdminSession } from "./session";

export async function requireAdmin(): Promise<AdminSession> {
  const session = await readAdminSession();
  if (!session) redirect("/login");
  return session;
}
