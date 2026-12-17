import Footer from "@/components/layout/footer";
import ProductGridItems from "@/components/layout/product-grid-items";
import Grid from "@/components/grid";
import { ErrorState } from "@/components/error-state";
import { Button } from "@shop/ui/components/button";
import { getCollections, getProducts } from "@/lib/store";
import { SearchIcon } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Page not found" };

export default async function NotFound() {
  const [collections, products] = await Promise.all([
    getCollections().catch(() => []),
    getProducts({}).catch(() => []),
  ]);
  const categories = collections.filter((c) => c.handle);
  const recommended = products.slice(0, 4);

  return (
    <>
      <div className="mx-auto max-w-(--breakpoint-2xl) px-4 py-12">
        <ErrorState
          title="Page not found"
          description="The page you're looking for doesn't exist or may have moved. Let's get you back on track."
          className="border-0 p-8"
        >
          <Button asChild><Link href="/">Back to homepage</Link></Button>
          <Button asChild variant="outline"><Link href="/search"><SearchIcon className="h-4 w-4" /> Search products</Link></Button>
        </ErrorState>

        {categories.length ? (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-semibold">Popular categories</h2>
            <div className="flex flex-wrap gap-3">
              {categories.map((c) => <Button key={c.handle} asChild variant="outline"><Link href={c.path}>{c.title}</Link></Button>)}
            </div>
          </section>
        ) : null}

        {recommended.length ? (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-semibold">Recommended products</h2>
            <Grid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"><ProductGridItems products={recommended} /></Grid>
          </section>
        ) : null}
      </div>
      <Footer />
    </>
  );
}
