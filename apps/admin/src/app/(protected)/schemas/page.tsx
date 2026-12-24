import { Suspense } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  BookOpenTextIcon,
  CheckCircle2Icon,
  RefreshCwIcon,
} from "lucide-react";

import { Alert, AlertDescription } from "@shop/ui/components/alert";
import { Badge } from "@shop/ui/components/badge";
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
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@shop/ui/components/native-select";

import {
  SchemaCreateForm,
  SchemaLifecycleButton,
} from "@/components/schemas/schema-forms";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import { SchemaStatusBadge } from "@/components/shared/status-badge";
import type {
  CategorySchemaResponse,
  SchemaCompatibilityResponse,
} from "@/lib/api/contracts";
import {
  compareCategorySchema,
  getCategorySchema,
  listCategories,
} from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";
import { prettyJson, shortId } from "@/lib/format";
import {
  parseUuidParam,
  parseVersionParam,
} from "@/lib/search-params";

export default function SchemasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <SchemasPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SchemasPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin();
  const params = await searchParams;
  const categoryId = parseUuidParam(params.category);
  const version = parseVersionParam(params.version);
  const baseline = parseVersionParam(params.baseline);

  const categories = unwrapServiceResult(
    await listCategories(session.sessionKey),
  );
  const categoryNames = new Map(
    categories.map((category) => [
      category.id,
      category.name || "Unnamed category",
    ]),
  );

  let schema: CategorySchemaResponse | null = null;
  let schemaError: string | null = null;
  let compatibility: SchemaCompatibilityResponse | null = null;
  let compatibilityError: string | null = null;

  if (categoryId && version) {
    const schemaResult = await getCategorySchema(
      session.sessionKey,
      categoryId,
      version,
    );
    if (schemaResult.success) {
      schema = schemaResult.data;
    } else if (schemaResult.errorCode === "NOT_FOUND") {
      schemaError = `No schema version ${version} exists for this category.`;
    } else {
      unwrapServiceResult(schemaResult);
    }
  }

  if (schema && categoryId && version && baseline) {
    const compatibilityResult = await compareCategorySchema(
      session.sessionKey,
      categoryId,
      version,
      baseline,
    );
    if (compatibilityResult.success) {
      compatibility = compatibilityResult.data;
    } else if (compatibilityResult.errorCode === "NOT_FOUND") {
      compatibilityError = `Could not compare against baseline version ${baseline}.`;
    } else {
      unwrapServiceResult(compatibilityResult);
    }
  }

  const selectedCategoryName = categoryId
    ? categoryNames.get(categoryId) || shortId(categoryId, 12)
    : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catalog schemas"
        description="Author draft definitions, compare compatibility, and control which schema versions are live for each category."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>New draft</CardTitle>
              <CardDescription>
                {categories.length === 0
                  ? "Create a category before adding schema versions."
                  : "Start a new schema version from a JSON object definition."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {categories.length === 0 ? (
                <Button asChild variant="outline" className="w-full">
                  <Link href="/categories">Open categories</Link>
                </Button>
              ) : (
                <SchemaCreateForm
                  key={categoryId ?? "all"}
                  categories={categories}
                  selectedCategoryId={categoryId}
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Inspect a version</CardTitle>
              <CardDescription>
                Look up a category schema by version and optionally compare it
                against a baseline.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                method="get"
                action="/schemas"
                className="space-y-4"
              >
                <FieldGroup className="gap-4">
                  <Field>
                    <FieldLabel htmlFor="schema-lookup-category">
                      Category
                    </FieldLabel>
                    <NativeSelect
                      id="schema-lookup-category"
                      name="category"
                      defaultValue={categoryId ?? ""}
                      className="w-full [&_select]:h-9 [&_select]:md:text-sm"
                      required
                    >
                      <NativeSelectOption value="">
                        Select a category
                      </NativeSelectOption>
                      {categories.map((category) => (
                        <NativeSelectOption
                          key={category.id}
                          value={category.id}
                        >
                          {category.name || "Unnamed category"}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  </Field>

                  <div className="grid grid-cols-2 gap-3">
                    <Field>
                      <FieldLabel htmlFor="schema-lookup-version">
                        Version
                      </FieldLabel>
                      <Input
                        id="schema-lookup-version"
                        name="version"
                        type="number"
                        inputMode="numeric"
                        min="1"
                        step="1"
                        defaultValue={version ? String(version) : ""}
                        className="h-9 tabular-nums md:text-sm"
                        required
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="schema-lookup-baseline">
                        Baseline
                      </FieldLabel>
                      <Input
                        id="schema-lookup-baseline"
                        name="baseline"
                        type="number"
                        inputMode="numeric"
                        min="1"
                        step="1"
                        defaultValue={baseline ? String(baseline) : ""}
                        placeholder="Optional"
                        className="h-9 tabular-nums md:text-sm"
                      />
                      <FieldDescription>
                        Compare against an earlier version.
                      </FieldDescription>
                    </Field>
                  </div>
                </FieldGroup>

                <Button type="submit" variant="secondary" className="w-full">
                  <RefreshCwIcon />
                  Load schema version
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {!categoryId || !version ? (
            <Card>
              <CardContent className="py-4">
                <Empty className="border-0 py-8">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <BookOpenTextIcon />
                    </EmptyMedia>
                    <EmptyTitle>Select a schema version</EmptyTitle>
                    <EmptyDescription>
                      Choose a category and version in the lookup form, or
                      create a new draft schema to get started.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </CardContent>
            </Card>
          ) : schemaError ? (
            <Alert>
              <AlertTriangleIcon />
              <AlertDescription>{schemaError}</AlertDescription>
            </Alert>
          ) : schema && categoryId && version ? (
            <>
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle>
                          {selectedCategoryName} · v{schema.version}
                        </CardTitle>
                        <SchemaStatusBadge status={schema.status} />
                        {schema.is_default ? (
                          <Badge
                            variant="outline"
                            className="border-primary/30 bg-primary/5 text-primary"
                          >
                            Default
                          </Badge>
                        ) : null}
                      </div>
                      <CardDescription>
                        Category {schema.category_id}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/products?category=${schema.category_id}`}>
                          View products
                        </Link>
                      </Button>
                      {schema.status === "draft" ? (
                        <SchemaLifecycleButton
                          key={`publish-${schema.version}`}
                          categoryId={schema.category_id}
                          version={schema.version}
                          mode="publish"
                        />
                      ) : null}
                      {schema.status === "published" ? (
                        <SchemaLifecycleButton
                          key={`deprecate-${schema.version}`}
                          categoryId={schema.category_id}
                          version={schema.version}
                          mode="deprecate"
                        />
                      ) : null}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  {baseline ? (
                    <div className="rounded-lg border border-border bg-muted/30 p-4">
                      <h3 className="mb-2 text-sm font-semibold">
                        Compatibility with v{baseline}
                      </h3>
                      {compatibilityError ? (
                        <p className="text-sm text-muted-foreground">
                          {compatibilityError}
                        </p>
                      ) : compatibility ? (
                        <div className="space-y-3">
                          <Alert
                            variant={
                              compatibility.potentially_breaking
                                ? "destructive"
                                : "default"
                            }
                          >
                            {compatibility.potentially_breaking ? (
                              <AlertTriangleIcon />
                            ) : (
                              <CheckCircle2Icon className="text-emerald-700" />
                            )}
                            <AlertDescription>
                              {compatibility.potentially_breaking
                                ? "This change may break existing structured product data."
                                : "No potentially breaking changes were detected against the selected baseline."}
                            </AlertDescription>
                          </Alert>
                          <dl className="grid gap-3 text-sm sm:grid-cols-2">
                            <div className="rounded-lg border border-border bg-card px-3 py-2.5">
                              <dt className="text-xs text-muted-foreground">
                                Affected products
                              </dt>
                              <dd className="mt-1 text-xl font-semibold tabular-nums">
                                {compatibility.affected_products}
                              </dd>
                            </div>
                            <div className="rounded-lg border border-border bg-card px-3 py-2.5">
                              <dt className="text-xs text-muted-foreground">
                                Affected variants
                              </dt>
                              <dd className="mt-1 text-xl font-semibold tabular-nums">
                                {compatibility.affected_variants}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Loading compatibility…
                        </p>
                      )}
                    </div>
                  ) : null}

                  <div className="overflow-hidden rounded-lg border border-border">
                    <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2">
                      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Definition
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {categoryId}
                      </span>
                    </div>
                    <pre className="max-h-[520px] overflow-auto bg-card p-4 font-mono text-xs leading-6">
                      {prettyJson(schema.definition)}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Alert>
              <AlertTriangleIcon />
              <AlertDescription>
                This schema version could not be loaded.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </div>
  );
}
