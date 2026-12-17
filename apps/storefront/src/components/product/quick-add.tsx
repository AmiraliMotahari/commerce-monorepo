"use client";

import { addItem } from "@/components/cart/actions";
import { useCart } from "@/components/cart/cart-context";
import { Button } from "@shop/ui/components/button";
import type { Product } from "@/lib/store/types";
import { PlusIcon } from "lucide-react";
import { startTransition } from "react";

export function QuickAdd({ product }: { product: Product }) {
  const { addCartItem } = useCart();
  const variant = product.variants[0];

  if (!variant) return null;

  return (
    <form
      className="w-full"
      action={async () => {
        startTransition(() => addCartItem(variant, product, 1));
        await addItem(null, { selectedVariantId: variant.id, quantity: 1 });
      }}
    >
      <Button type="submit" variant="outline" size="sm" className="w-full">
        <PlusIcon className="h-4 w-4" />
        Quick add
      </Button>
    </form>
  );
}
