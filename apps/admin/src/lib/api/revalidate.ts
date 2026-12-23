import "server-only";

import { revalidatePath } from "next/cache";

export function productListRevalidatePaths() {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/orders");
}

export function productRevalidatePaths(productId: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${productId}`);
}
