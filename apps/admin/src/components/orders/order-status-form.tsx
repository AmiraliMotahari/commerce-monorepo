"use client";

import { useStateAction } from "next-safe-action/hooks";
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
import { firstFieldError } from "@/lib/action-result";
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
  const { formAction, result, isPending } = useStateAction(
    updateOrderStatusAction,
    {
      onSuccess: ({ data }) => {
        toast.success(data?.message ?? "Order status updated.");
      },
    },
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <ActionFeedback result={result} />

      <Field data-invalid={Boolean(firstFieldError(result, "status"))}>
        <FieldLabel htmlFor={`order-status-${orderId}`}>
          Fulfillment status
        </FieldLabel>
        <NativeSelect
          id={`order-status-${orderId}`}
          name="status"
          key={status}
          defaultValue={status}
          className="w-full [&_select]:h-9 [&_select]:md:text-sm"
          aria-invalid={Boolean(firstFieldError(result, "status"))}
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
        <FieldError>{firstFieldError(result, "status")}</FieldError>
      </Field>

      <SubmitButton
        variant="outline"
        className="w-full"
        pendingText="Updating status…"
        pending={isPending}
      >
        Save status
      </SubmitButton>
    </form>
  );
}
