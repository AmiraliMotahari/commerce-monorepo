"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@shop/ui/components/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@shop/ui/components/native-select";

import { updateOrderStatusAction } from "@/actions/orders";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import {
  firstFieldError,
  initialActionState,
} from "@/lib/action-state";
import type { OrderStatus } from "@/lib/api/contracts";
import { orderStatusLabels } from "@/lib/format";
import { orderStatusValues } from "@/lib/api/schemas";

export function OrderStatusForm({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const [state, formAction] = useActionState(
    updateOrderStatusAction,
    initialActionState,
  );

  useEffect(() => {
    if (state.status === "success") {
      toast.success(state.message ?? "Order status updated.");
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <ActionFeedback state={state} />

      <Field data-invalid={Boolean(firstFieldError(state, "status"))}>
        <FieldLabel htmlFor={`order-status-${orderId}`}>
          Fulfillment status
        </FieldLabel>
        <NativeSelect
          id={`order-status-${orderId}`}
          name="status"
          key={status}
          defaultValue={status}
          className="w-full [&_select]:h-9 [&_select]:md:text-sm"
          aria-invalid={Boolean(firstFieldError(state, "status"))}
          required
        >
          {orderStatusValues.map((statusValue) => (
            <NativeSelectOption key={statusValue} value={statusValue}>
              {orderStatusLabels[statusValue] ?? statusValue}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <FieldDescription>
          Status changes are reflected immediately in order records.
        </FieldDescription>
        <FieldError>{firstFieldError(state, "status")}</FieldError>
      </Field>

      <SubmitButton
        variant="outline"
        className="w-full"
        pendingText="Updating status…"
      >
        Save status
      </SubmitButton>
    </form>
  );
}
