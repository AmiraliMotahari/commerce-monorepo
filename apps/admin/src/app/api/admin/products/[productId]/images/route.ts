import { NextResponse } from "next/server";

import { BackendRequestError } from "@shop/server/backend";
import { adminWrite } from "@/lib/api/admin";
import { uuidSchema } from "@/lib/api/schemas";
import { readAdminSession } from "@/lib/auth/session";
import {
  detectImageType,
  MAX_IMAGE_BASE64_LENGTH,
  MAX_IMAGE_BYTES,
} from "@/lib/images";

type RouteContext = {
  params: Promise<{ productId: string }>;
};

function errorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: Request, context: RouteContext) {
  const session = await readAdminSession();
  if (!session) {
    return errorResponse("Your session has expired. Sign in again.", 401);
  }

  const { productId } = await context.params;
  const id = uuidSchema.safeParse(productId);
  if (!id.success) {
    return errorResponse("Invalid product identifier.", 400);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse("The upload could not be read.", 400);
  }

  const file = formData.get("image");
  if (!(file instanceof File)) {
    return errorResponse("Choose an image file to upload.", 400);
  }

  if (file.size === 0) {
    return errorResponse("The selected file is empty.", 400);
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return errorResponse("Images must be 1.5 MB or smaller.", 413);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!detectImageType(bytes)) {
    return errorResponse("Use a PNG, JPEG, WebP, or GIF image.", 415);
  }

  const content = Buffer.from(bytes).toString("base64");
  if (content.length > MAX_IMAGE_BASE64_LENGTH) {
    return errorResponse("The encoded image exceeds the API size limit.", 413);
  }

  try {
    const created = await adminWrite<{ id: string }>(session, {
      method: "POST",
      path: `/api/v1/products/${encodeURIComponent(id.data)}/images`,
      body: { content },
    });

    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (error) {
    if (error instanceof BackendRequestError) {
      return errorResponse(error.message, error.status || 502);
    }
    return errorResponse("The image could not be uploaded.", 502);
  }
}
