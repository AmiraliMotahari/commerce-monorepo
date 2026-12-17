"use client";

import { addItem } from "@/components/cart/actions";
import { Product, ProductVariant } from "@/lib/store/types";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { useCart } from "./cart-context";
import { cn } from "cn";
import { MinusIcon, PlusIcon } from "lucide-react";

function SubmitButton({
  availableForSale,
  selectedVariantId,
}: {
  availableForSale: boolean;
  selectedVariantId: string | undefined;
}) {
  const buttonClasses =
    "relative flex w-full items-center justify-center rounded-full bg-blue-600 p-4 tracking-wide text-white";
  const disabledClasses = "cursor-not-allowed opacity-60 hover:opacity-60";

  if (!availableForSale) {
    return (
      <button disabled className={cn(buttonClasses, disabledClasses)}>
        Out of stock
      </button>
    );
  }

  if (!selectedVariantId) {
    return (
      <button
        aria-label="Please select an option"
        disabled
        className={cn(buttonClasses, disabledClasses)}
      >
        <div className="absolute left-0 ml-4">
          <PlusIcon className="h-5" />
        </div>
        Select options
      </button>
    );
  }

  return (
    <button
      aria-label="Add to cart"
      className={cn(buttonClasses, {
        "hover:opacity-90": true,
      })}
    >
        <div className="absolute left-0 ml-4">
          <PlusIcon className="h-5" />
        </div>
        Add to cart
    </button>
  );
}

export function AddToCart({ product }: { product: Product }) {
  const { variants, availableForSale } = product;
  const { addCartItem } = useCart();
  const searchParams = useSearchParams();
  const [message, formAction] = useActionState(addItem, null);
  const [quantity, setQuantity] = useState(1);

  const variant = variants.find((variant: ProductVariant) =>
    variant.selectedOptions.every(
      (option) => option.value === searchParams.get(option.name.toLowerCase()),
    ),
  );
  const defaultVariantId = variants.length === 1 ? variants[0]?.id : undefined;
  const selectedVariantId = variant?.id || defaultVariantId;
  const finalVariant = variants.find(
    (variant) => variant.id === selectedVariantId,
  );
  const variantAvailable =
    (finalVariant ? finalVariant.availableForSale : availableForSale) &&
    availableForSale;
  return (
    <form
      action={async () => {
        if (!finalVariant) return;
        addCartItem(finalVariant, product, quantity);
        await formAction({ selectedVariantId, quantity });
      }}
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm font-medium">Quantity</span>
        <div className="inline-flex items-center rounded-full border">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="size-10 disabled:opacity-40"
          >
            <MinusIcon className="mx-auto h-4 w-4" />
          </button>
          <span className="min-w-8 text-center text-sm" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => q + 1)}
            className="size-10"
          >
            <PlusIcon className="mx-auto h-4 w-4" />
          </button>
        </div>
      </div>
      <SubmitButton
        availableForSale={variantAvailable}
        selectedVariantId={selectedVariantId}
      />
      <p aria-live="polite" className="sr-only" role="status">
        {message}
      </p>
      {!variantAvailable ? (
        <p className="mt-2 text-center text-sm text-muted-foreground">
          This item is currently unavailable.
        </p>
      ) : !selectedVariantId ? (
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Please select all options before adding to cart.
        </p>
      ) : null}
    </form>
  );
}
