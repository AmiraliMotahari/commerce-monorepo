import "server-only";

import { NextResponse } from "next/server";

import { BackendRequestError } from "@shop/server/backend";
import { getBackendClient } from "@/lib/api/backend";
import { readAdminSession } from "@/lib/auth/session";
import {
  detectImageType,
  imageMimeTypes,
  toUint8Array,
  type ImageMimeType,
} from "@/lib/images";

type RouteContext = {
  params: Promise<{ productId: string; imageId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await readAdminSession();
  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { productId, imageId } = await context.params;

  try {
    const result = await getBackendClient().request<ArrayBuffer>({
      method: "GET",
      path: `/api/v1/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`,
      cookies: session.backendCookies,
      responseType: "arraybuffer",
    });

    const bytes = toUint8Array(result.data);
    const declaredType =
      typeof result.headers["content-type"] === "string"
        ? result.headers["content-type"].split(";")[0]?.trim().toLowerCase()
        : undefined;
    const type =
      detectImageType(bytes) ??
      (imageMimeTypes.includes(declaredType as ImageMimeType)
        ? (declaredType as ImageMimeType)
        : undefined);

    if (!type) {
      return new NextResponse("Unsupported image response", { status: 502 });
    }

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": type,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof BackendRequestError) {
      const status = error.status === 404 ? 404 : error.status >= 400 && error.status < 500 ? error.status : 502;
      return new NextResponse(null, { status });
    }
    return new NextResponse(null, { status: 502 });
  }
}
