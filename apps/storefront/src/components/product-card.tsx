import { GridTileImage } from "@/components/grid/tile";
import Price from "@/components/price";
import { Badge } from "@shop/ui/components/badge";
import { QuickAdd } from "@/components/product/quick-add";
import type { Product, ProductVariant } from "@/lib/store/types";
import Link from "next/link";

const minVariant = (product: Product): ProductVariant | undefined =>
  [...product.variants].sort(
    (a, b) => Number(a.price.amount) - Number(b.price.amount),
  )[0];

export function ProductCard({ product }: { product: Product }) {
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
  const quickAddable = product.variants.length === 1 && product.availableForSale;
  const href = `/product/${product.handle}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full">
        <Link href={href} prefetch={true} className="block h-full w-full">
          <GridTileImage
            alt={product.featuredImage?.altText ?? product.title}
            src={product.featuredImage?.url}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          />
        </Link>
        {discounted ? (
          <Badge className="absolute left-2 top-2" variant="destructive">
            -{discountPercent}%
          </Badge>
        ) : null}
        {product.tags.includes("sale") && !discounted ? (
          <Badge className="absolute left-2 top-2" variant="destructive">
            Sale
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-col gap-1">
        <Link href={href} className="text-sm font-medium hover:underline">
          {product.title}
        </Link>
        <p className="text-xs text-muted-foreground">
          {product.availableForSale ? "In stock" : "Out of stock"}
        </p>
        <div className="flex flex-wrap items-baseline gap-2">
          <Price
            amount={price.amount}
            currencyCode={price.currencyCode}
            className="text-sm font-semibold"
          />
          {discounted ? (
            <Price
              amount={originalPrice.amount}
              currencyCode={originalPrice.currencyCode}
              className="text-xs text-muted-foreground line-through"
            />
          ) : null}
        </div>
      </div>

      {quickAddable ? <QuickAdd product={product} /> : null}
    </div>
  );
}
