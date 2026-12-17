"use client";

import { DeleteItemButton } from "@/components/cart/delete-item-button";
import { EditItemQuantityButton } from "@/components/cart/edit-item-quantity-button";
import { CouponCode } from "@/components/cart/coupon-code";
import { useCart } from "@/components/cart/cart-context";
import Price from "@/components/price";
import { Button } from "@shop/ui/components/button";
import { DEFAULT_OPTION } from "@/lib/constants";
import Image from "next/image";
import Link from "next/link";

const money = (amount: number, currencyCode: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode }).format(amount);

export default function CartPage() {
  const { cart, updateCartItem, coupon, discountAmount } = useCart();
  const lines = cart?.lines ?? [];
  const currencyCode = cart?.cost.totalAmount.currencyCode ?? "USD";
  const subtotal = Number(cart?.cost.subtotalAmount.amount ?? 0);
  const total = Math.max(0, subtotal - discountAmount);

  return (
    <div className="mx-auto max-w-(--breakpoint-2xl) px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Shopping cart</h1>

      {lines.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-12 text-center">
          <h2 className="text-xl font-semibold">Your cart is empty</h2>
          <p className="text-sm text-muted-foreground">Looks like you haven&apos;t added anything yet.</p>
          <Button asChild>
            <Link href="/search">Continue shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="divide-y rounded-lg border">
            {lines.map((line) => {
              const variantTitle = line.merchandise.title !== DEFAULT_OPTION ? line.merchandise.title : null;
              const variantLabel = line.merchandise.selectedOptions
                .filter((o) => o.value !== DEFAULT_OPTION)
                .map((o) => `${o.name}: ${o.value}`)
                .join(", ");
              const unitPrice = Number(line.cost.totalAmount.amount) / line.quantity;

              return (
                <li key={line.id ?? line.merchandise.id} className="flex flex-wrap gap-4 p-4">
                  <div className="relative h-24 w-24 flex-none overflow-hidden rounded-md border bg-muted">
                    {line.merchandise.product.featuredImage?.url ? (
                      <Image
                        src={line.merchandise.product.featuredImage.url}
                        alt={line.merchandise.product.featuredImage.altText || line.merchandise.product.title}
                        width={96}
                        height={96}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <Link href={`/product/${line.merchandise.product.handle}`} className="font-medium hover:underline">
                      {line.merchandise.product.title}
                    </Link>
                    {variantTitle || variantLabel ? (
                      <p className="text-sm text-muted-foreground">{variantLabel || variantTitle}</p>
                    ) : null}
                    <p className="text-sm text-muted-foreground">
                      Unit price: {money(unitPrice, line.cost.totalAmount.currencyCode)}
                    </p>
                    <div className="mt-2">
                      <EditItemQuantityButton item={line} type="minus" optimisticUpdate={updateCartItem} />
                      <span className="mx-2">{line.quantity}</span>
                      <EditItemQuantityButton item={line} type="plus" optimisticUpdate={updateCartItem} />
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Price amount={line.cost.totalAmount.amount} currencyCode={line.cost.totalAmount.currencyCode} />
                    <DeleteItemButton item={line} optimisticUpdate={updateCartItem} />
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="h-fit rounded-lg border p-6 lg:sticky lg:top-4">
            <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
            <CouponCode />
            <div className="mt-4 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(subtotal, currencyCode)}</span>
              </div>
              <div className="flex justify-between">
                <span>Total discount{coupon ? ` (${coupon.code})` : ""}</span>
                <span>-{money(discountAmount, currencyCode)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Estimated shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Estimated taxes</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-semibold">
                <span>Estimated total</span>
                <span>{money(total, currencyCode)}</span>
              </div>
              <p className="text-xs text-muted-foreground">{currencyCode}</p>
            </div>
            <Button asChild className="mt-4 w-full">
              <Link href="/checkout">Proceed to checkout</Link>
            </Button>
            <Button asChild variant="outline" className="mt-2 w-full">
              <Link href="/search">Continue shopping</Link>
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}
