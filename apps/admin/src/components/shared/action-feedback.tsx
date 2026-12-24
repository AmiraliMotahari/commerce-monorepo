import { CircleAlertIcon } from "lucide-react";

import {
  Alert,
  AlertDescription,
} from "@shop/ui/components/alert";
import {
  formErrorMessage,
  type ActionResultLike,
} from "@/lib/action-result";

export function ActionFeedback({
  result,
}: {
  result: ActionResultLike | undefined;
}) {
  const message = formErrorMessage(result);
  if (!message) return null;

  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
