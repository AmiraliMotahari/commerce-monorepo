import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE } from "@/lib/auth/constants";

export function proxy(request: NextRequest) {
  const response = NextResponse.next();

  if (
    request.nextUrl.pathname === "/login" &&
    request.nextUrl.searchParams.has("expired")
  ) {
    response.cookies.delete(ADMIN_SESSION_COOKIE);
  }

  return response;
}

export const config = {
  matcher: ["/login"],
};
