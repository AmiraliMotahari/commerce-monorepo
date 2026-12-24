import "server-only";

import { NextResponse } from "next/server";

import { getProductImage } from "@/lib/api/services";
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

  const result = await getProductImage(
    session.sessionKey,
    productId,
    imageId,
  );

  if (!result.success) {
    const status =
      result.errorCode === "UNAUTHENTICATED"
        ? 401
        : result.errorCode === "NOT_FOUND"
          ? 404
          : result.errorCode === "FORBIDDEN"
            ? 403
            : result.errorCode === "VALIDATION_ERROR"
              ? 400
              : 502;
    return new NextResponse(null, { status });
  }

  const bytes = toUint8Array(result.data.data);
  const declaredType = result.data.contentType
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();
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
}
