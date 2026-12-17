import Grid from "@/components/grid";
import Footer from "@/components/layout/footer";
import ProductGridItems from "@/components/layout/product-grid-items";
import { Button } from "@shop/ui/components/button";
import {
  getCollectionProducts,
  getCollections,
  type ProductFilters as StoreFilters,
} from "@/lib/store";
import type { Product } from "@/lib/store/types";
import { Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const metadata = {
  description:
    "A demo ecommerce storefront built with Next.js and placeholder data.",
  openGraph: {
    type: "website",
  },
};

async function ProductSection({
  title,
  description,
  products,
}: {
  title: string;
  description?: string;
  products: Product[];
}) {
  if (!products.length) return null;

  return (
    <section className="mx-auto max-w-(--breakpoint-2xl) px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          {description ? (
            <p className="mt-1 text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <Link href="/search" className="text-sm underline">
          View all
        </Link>
      </div>
      <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <ProductGridItems products={products.slice(0, 4)} />
      </Grid>
    </section>
  );
}

export default async function HomePage() {
  const [collections, featured, newArrivals, promotional] = await Promise.all([
    getCollections(),
    getCollectionProducts({ collection: "hidden-homepage-featured-items" }),
    getCollectionProducts({
      collection: "all",
      sortKey: "CREATED_AT",
      reverse: true,
    }),
    getCollectionProducts({
      collection: "sale",
      filters: { availableOnly: true } satisfies StoreFilters,
    }),
  ]);

  const categories = collections.filter((c) => c.handle);

  return (
    <>
      <section className="mx-auto grid max-w-(--breakpoint-2xl) items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-20">
        <div>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Thoughtfully made essentials for everyday life
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Discover our curated selection of quality products, shipped fast and
            backed by easy returns.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/search">Shop now</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/search">Browse collections</Link>
            </Button>
          </div>
        </div>
        <div className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
          {featured[0]?.featuredImage ? (
            <Image
              src={featured[0].featuredImage.url}
              alt={featured[0].featuredImage.altText ?? featured[0].title}
              fill
              className="object-cover"
              sizes="(min-width: 768px) 50vw, 100vw"
              priority
            />
          ) : null}
        </div>
      </section>

      {categories.length ? (
        <section className="mx-auto max-w-(--breakpoint-2xl) px-4 py-8">
          <h2 className="mb-6 text-2xl font-bold">Shop by category</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.handle}
                href={category.path}
                className="rounded-lg border bg-card p-6 transition-colors hover:border-primary"
              >
                <h3 className="font-semibold">{category.title}</h3>
                {category.description ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {category.description}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <ProductSection title="Featured products" products={featured} />
      <ProductSection
        title="New arrivals"
        products={newArrivals.filter((p) => !featured.includes(p))}
      />
      <ProductSection
        title="Promotional products"
        description="Special offers for a limited time."
        products={promotional}
      />

      {categories.length ? (
        <section className="mx-auto max-w-(--breakpoint-2xl) px-4 py-8">
          <h2 className="mb-6 text-2xl font-bold">Featured collections</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <Button key={category.handle} asChild variant="outline">
                <Link href={category.path}>{category.title}</Link>
              </Button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-(--breakpoint-2xl) px-4 py-8">
        <div className="rounded-lg border bg-card p-8 md:p-12">
          <h2 className="text-2xl font-bold">Our story</h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            We&apos;re a small team dedicated to making simple, durable products
            that earn a place in your everyday routine. Every item is carefully
            chosen, honestly priced, and backed by real customer support.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link href="/about">About us</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-(--breakpoint-2xl) px-4 py-8">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li className="flex items-center gap-3 rounded-lg border p-4">
            <Truck className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">Fast, reliable shipping</span>
          </li>
          <li className="flex items-center gap-3 rounded-lg border p-4">
            <RotateCcw className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">Easy returns</span>
          </li>
          <li className="flex items-center gap-3 rounded-lg border p-4">
            <Headphones className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">Support when you need it</span>
          </li>
          <li className="flex items-center gap-3 rounded-lg border p-4">
            <ShieldCheck className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm">Secure checkout</span>
          </li>
        </ul>
      </section>

      <Footer />
    </>
  );
}
