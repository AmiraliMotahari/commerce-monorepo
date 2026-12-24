"use server";

import { revalidatePath } from "next/cache";

import {
  adminActionClient,
  returnServerError,
} from "@/lib/safe-action";
import { orderStatusFormSchema } from "@/lib/api/schemas";
import { updateOrderStatus } from "@/lib/api/services";

export const updateOrderStatusAction = adminActionClient
  .metadata({ actionName: "update-order-status" })
  .inputSchema(orderStatusFormSchema)
  .stateAction<{ message: string }>(async ({ parsedInput, ctx }) => {
    const result = await updateOrderStatus(
      ctx.sessionKey,
      parsedInput.orderId,
      parsedInput.status,
    );

    if (!result.success) {
      return returnServerError(result.error);
    }

    revalidatePath("/");
    revalidatePath("/orders");
    revalidatePath(`/orders/${parsedInput.orderId}`);

    return { message: "Order status updated." };
  });
