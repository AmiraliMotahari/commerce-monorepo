import { Suspense } from "react";
import Link from "next/link";
import { BoxesIcon, PlusIcon, TagsIcon } from "lucide-react";

import { Button } from "@shop/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shop/ui/components/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@shop/ui/components/empty";

import {
  createProductAction,
  createStructuredProductAction,
} from "@/actions/products";
import { ProductForm } from "@/components/catalog/product-form";
import { StructuredProductForm } from "@/components/catalog/structured-product-form";
import { PageLoading } from "@/components/shared/page-loading";
import { BackLink } from "@/components/shared/back-link";
import { PageHeader } from "@/components/shared/page-header";
import { listCategories } from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";
import { searchParamValue } from "@/lib/search-params";

export default function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <NewProductPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewProductPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const isStructured = searchParamValue(params.type) === "structured";
  const categories = unwrapServiceResult(
    await listCategories(session.sessionKey),
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <BackLink href="/products">Products</BackLink>
        <PageHeader
          title="New product"
          description={
            isStructured
              ? "Create a schema-aware product with structured attributes and variant inventory."
              : "Create a straightforward product with a single price and stock count."
          }
          actions={
            <>
              <Button asChild variant={isStructured ? "outline" : "default"}>
                <Link href="/products/new">
                  <BoxesIcon />
                  Simple
                </Link>
              </Button>
              <Button
                asChild
                variant={isStructured ? "default" : "outline"}
              >
                <Link href="/products/new?type=structured">
                  <TagsIcon />
                  Structured
                </Link>
              </Button>
            </>
          }
        />
      </div>

      {categories.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <Empty className="border-0">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <TagsIcon />
                </EmptyMedia>
                <EmptyTitle>Create a category first</EmptyTitle>
                <EmptyDescription>
                  Every product belongs to a category. Add one, then come back
                  to create products.
                </EmptyDescription>
              </EmptyHeader>
              <Button asChild>
                <Link href="/categories">
                  <PlusIcon />
                  Create category
                </Link>
              </Button>
            </Empty>
          </CardContent>
        </Card>
      ) : (
        <div className="max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>
                {isStructured ? "Structured product" : "Simple product"}
              </CardTitle>
              <CardDescription>
                {isStructured
                  ? "Attributes must align with the category schema. Variants are created together with the product."
                  : "Simple products receive their own initial stock record after creation."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isStructured ? (
                <StructuredProductForm
                  action={createStructuredProductAction}
                  categories={categories}
                />
              ) : (
                <ProductForm
                  action={createProductAction}
                  categories={categories}
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
