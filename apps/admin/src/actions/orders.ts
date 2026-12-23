"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/lib/action-state";
import { validationState } from "@/lib/action-state";
import { actionFailure } from "@/lib/api/action-failure";
import { orderStatusUpdateSchema } from "@/lib/api/schemas";
import { updateOrderStatus } from "@/lib/api/services";
import { requireAdmin } from "@/lib/auth/guard";

export async function updateOrderStatusAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = orderStatusUpdateSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
  });

  if (!parsed.success) return validationState(parsed.error);

  try {
    await updateOrderStatus(session, parsed.data.orderId, parsed.data.status);
  } catch (error) {
    return actionFailure(error);
  }

  revalidatePath("/");
  revalidatePath("/orders");
  revalidatePath(`/orders/${parsed.data.orderId}`);

  return { status: "success", message: "Order status updated." };
}
