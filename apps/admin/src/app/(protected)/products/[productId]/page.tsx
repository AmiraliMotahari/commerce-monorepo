import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  BoxesIcon,
  ImageIcon,
  LayersIcon,
  TagsIcon,
} from "lucide-react";

import { Badge } from "@shop/ui/components/badge";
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
import { Separator } from "@shop/ui/components/separator";

import {
  updateProductAction,
  updateStructuredProductAction,
} from "@/actions/products";
import { DeleteProductButton } from "@/components/catalog/delete-product-button";
import { ProductForm } from "@/components/catalog/product-form";
import { ProductImageUploader } from "@/components/catalog/product-image-uploader";
import { ProductStockForm } from "@/components/catalog/product-stock-form";
import { StructuredProductForm } from "@/components/catalog/structured-product-form";
import {
  AddVariantForm,
  VariantEditForm,
} from "@/components/catalog/variant-forms";
import { PageLoading } from "@/components/shared/page-loading";
import { BackLink } from "@/components/shared/back-link";
import { PageHeader } from "@/components/shared/page-header";
import { uuidSchema } from "@/lib/api/schemas";
import type { CategorySchemaResponse } from "@/lib/api/contracts";
import {
  getCategorySchema,
  getProduct,
  listCategories,
} from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";
import { shortId } from "@/lib/format";

function hasAttributes(value: unknown) {
  return (
    Boolean(value) &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value as Record<string, unknown>).length > 0
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <ProductDetailPageContent params={params} />
    </Suspense>
  );
}

async function ProductDetailPageContent({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const session = await requireAdmin();
  const { productId } = await params;
  const id = uuidSchema.safeParse(productId);
  if (!id.success) notFound();

  const [productResult, categoriesResult] = await Promise.all([
    getProduct(session.sessionKey, id.data),
    listCategories(session.sessionKey),
  ]);

  if (!productResult.success && productResult.errorCode === "NOT_FOUND") {
    notFound();
  }

  const product = unwrapServiceResult(productResult);
  const categories = unwrapServiceResult(categoriesResult);

  let schema: CategorySchemaResponse | null = null;
  if (product.schema_version != null) {
    const schemaResult = await getCategorySchema(
      session.sessionKey,
      product.category_id,
      product.schema_version,
    );
    if (schemaResult.success) {
      schema = schemaResult.data;
    } else if (schemaResult.errorCode !== "NOT_FOUND") {
      unwrapServiceResult(schemaResult);
    }
  }

  const category = categories.find(
    (item) => item.id === product.category_id,
  );
  const categoryName = category?.name || "Unnamed category";
  const variants = product.variants ?? [];
  const imageIds = product.image_ids ?? [];
  const isStructured =
    product.schema_version != null ||
    variants.length > 0 ||
    hasAttributes(product.attributes);
  const productName = product.name || "Unnamed product";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <BackLink href="/products">Products</BackLink>
        <PageHeader
          title={productName}
          description={`Product ID ${product.id}`}
          actions={
            <Badge
              variant="outline"
              className={
                isStructured
                  ? "border-indigo-200 bg-indigo-50 text-indigo-900"
                  : "border-border bg-muted/60 text-foreground"
              }
            >
              {isStructured ? "Structured" : "Simple"}
            </Badge>
          }
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Product details</CardTitle>
              <CardDescription>
                {isStructured
                  ? "Update the product copy and structured attributes."
                  : "Update the category, name, price, and description."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isStructured ? (
                <StructuredProductForm
                  action={updateStructuredProductAction}
                  categories={categories}
                  product={product}
                  schema={schema}
                  submitLabel="Save product"
                />
              ) : (
                <ProductForm
                  action={updateProductAction}
                  categories={categories}
                  product={product}
                  submitLabel="Save product"
                />
              )}
            </CardContent>
          </Card>

          {isStructured ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LayersIcon className="size-4 text-muted-foreground" />
                  Variants
                </CardTitle>
                <CardDescription>
                  {variants.length} variant{variants.length === 1 ? "" : "s"}{" "}
                  configured for this product.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {variants.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                    No variants are attached yet. Add the first variant below.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {variants.map((variant) => (
                      <VariantEditForm
                        key={variant.id}
                        productId={product.id}
                        variant={variant}
                        schema={schema}
                      />
                    ))}
                  </div>
                )}

                <Separator />

                <div className="space-y-1">
                  <h3 className="text-sm font-semibold">Add a variant</h3>
                  <p className="text-xs text-muted-foreground">
                    New variants require a unique SKU, options for the product
                    schema, price, and initial quantity.
                  </p>
                </div>
                <AddVariantForm productId={product.id} schema={schema} />
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="space-y-6 lg:sticky lg:top-20">
          <Card>
            <CardHeader>
              <CardTitle>Inventory</CardTitle>
              <CardDescription>
                Current stock:{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {product.stock}
                </span>{" "}
                units
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProductStockForm
                productId={product.id}
                stock={product.stock}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Images</CardTitle>
              <CardDescription>
                {imageIds.length === 0
                  ? "No images are attached to this product yet."
                  : `${imageIds.length} image${imageIds.length === 1 ? "" : "s"} attached.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {imageIds.length === 0 ? (
                <Empty className="border py-6">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <ImageIcon />
                    </EmptyMedia>
                    <EmptyTitle>No images</EmptyTitle>
                    <EmptyDescription>
                      Upload a product image to use in the storefront.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {imageIds.map((imageId, index) => (
                    <div
                      key={imageId}
                      className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted"
                    >
                      <Image
                        src={`/api/images/${product.id}/${imageId}`}
                        alt={`${productName} image ${index + 1}`}
                        fill
                        unoptimized
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              <Separator />
              <ProductImageUploader productId={product.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Product record</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <TagsIcon className="size-3.5" />
                    Category
                  </dt>
                  <dd className="text-right">
                    <Link
                      href={`/products?category=${product.category_id}`}
                      className="font-medium hover:underline"
                    >
                      {categoryName}
                    </Link>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-muted-foreground">
                    <BoxesIcon className="size-3.5" />
                    Type
                  </dt>
                  <dd className="text-right">
                    {isStructured ? "Structured" : "Simple"}
                  </dd>
                </div>
                {product.schema_version != null ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Schema version</dt>
                    <dd className="text-right tabular-nums">
                      v{product.schema_version}
                    </dd>
                  </div>
                ) : null}
                {isStructured ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Variants</dt>
                    <dd className="text-right tabular-nums">
                      {variants.length}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted-foreground">ID</dt>
                  <dd
                    className="break-all text-right font-mono text-[11px]"
                    title={product.id}
                  >
                    {shortId(product.id, 18)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="text-destructive">Danger zone</CardTitle>
              <CardDescription>
                Deleting removes the product from the catalog permanently.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DeleteProductButton
                productId={product.id}
                productName={productName}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
