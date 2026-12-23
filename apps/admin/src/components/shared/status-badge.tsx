import { cn } from "cn";
import { Badge } from "@shop/ui/components/badge";

import {
  orderStatusLabels,
  orderStatusTone,
  schemaStatusLabels,
  schemaStatusTone,
} from "@/lib/format";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border font-medium",
        orderStatusTone[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {orderStatusLabels[status] ?? status}
    </Badge>
  );
}

export function SchemaStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border font-medium",
        schemaStatusTone[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {schemaStatusLabels[status] ?? status}
    </Badge>
  );
}
