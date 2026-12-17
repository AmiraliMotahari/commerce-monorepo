import { AddToCart } from "@/components/cart/add-to-cart";
import Price from "@/components/price";
import Prose from "@/components/prose";
import { Product, ProductVariant } from "@/lib/store/types";
import { VariantSelector } from "./variant-selector";

const minVariant = (product: Product): ProductVariant | undefined =>
  [...product.variants].sort(
    (a, b) => Number(a.price.amount) - Number(b.price.amount),
  )[0];

export function ProductDescription({ product }: { product: Product }) {
  const variant = minVariant(product);
  const price = variant?.price ?? product.priceRange.minVariantPrice;
  const originalPrice = variant?.originalPrice;
  const discounted =
    originalPrice && Number(originalPrice.amount) > Number(price.amount);
  const discountPercent = discounted
    ? Math.round(
        ((Number(originalPrice.amount) - Number(price.amount)) /
          Number(originalPrice.amount)) *
          100,
      )
    : 0;

  return (
    <>
      <div className="mb-6 flex flex-col border-b pb-6 dark:border-neutral-700">
        <h1 className="mb-2 text-5xl font-medium">{product.title}</h1>
        <div className="mr-auto flex flex-wrap items-center gap-2">
          <div className="w-auto rounded-full bg-blue-600 p-2 text-sm text-white">
            <Price amount={price.amount} currencyCode={price.currencyCode} />
          </div>
          {discounted ? (
            <>
              <Price
                amount={originalPrice.amount}
                currencyCode={originalPrice.currencyCode}
                className="text-sm text-muted-foreground line-through"
              />
              <span className="rounded-full bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive">
                Save {discountPercent}%
              </span>
            </>
          ) : null}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {product.availableForSale ? "In stock" : "Out of stock"}
        </p>
      </div>
      <VariantSelector options={product.options} variants={product.variants} />
      {product.descriptionHtml ? (
        <Prose
          className="mb-6 text-sm leading-tight dark:text-white/60"
          html={product.descriptionHtml}
        />
      ) : null}
      <AddToCart product={product} />
      <div className="mt-4 space-y-1 border-t pt-4 text-xs text-muted-foreground">
        <p>Shipping information will be shown at checkout.</p>
        <p>Returns are accepted per the store&apos;s return policy.</p>
      </div>
    </>
  );
}
