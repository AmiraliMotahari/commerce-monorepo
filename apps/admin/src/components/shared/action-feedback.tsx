import { CircleAlertIcon, CircleCheckIcon } from "lucide-react";

import {
  Alert,
  AlertDescription,
} from "@shop/ui/components/alert";
import type { ActionState } from "@/lib/action-state";

export function ActionFeedback({ state }: { state: ActionState }) {
  if (state.status === "error" && state.message) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertDescription>{state.message}</AlertDescription>
      </Alert>
    );
  }

  if (state.status === "success" && state.message) {
    return (
      <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
        <CircleCheckIcon className="text-emerald-700" />
        <AlertDescription className="text-emerald-900/90">
          {state.message}
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
