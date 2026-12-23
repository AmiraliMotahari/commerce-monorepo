import { Badge } from "@shop/ui/components/badge";

export function StockIndicator({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <Badge
        variant="outline"
        className="border-rose-200 bg-rose-50 text-rose-800"
      >
        Out of stock
      </Badge>
    );
  }

  if (stock <= 5) {
    return (
      <Badge
        variant="outline"
        className="border-amber-200 bg-amber-50 text-amber-900"
      >
        {stock} low
      </Badge>
    );
  }

  return <span className="tabular-nums">{stock}</span>;
}
