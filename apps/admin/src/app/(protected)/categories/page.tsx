import { Suspense } from "react";
import { CategoriesManager } from "@/components/catalog/categories-manager";
import { PageLoading } from "@/components/shared/page-loading";
import { PageHeader } from "@/components/shared/page-header";
import { listCategories } from "@/lib/api/services";
import { unwrapServiceResult } from "@/lib/api/unwrap";
import { requireAdmin } from "@/lib/auth/guard";

export default function CategoriesPage() {
  return (
    <Suspense fallback={<PageLoading rows={6} />}>
      <CategoriesPageContent />
    </Suspense>
  );
}

async function CategoriesPageContent() {
  const session = await requireAdmin();
  const categories = unwrapServiceResult(
    await listCategories(session.sessionKey),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Organize products into groups that share structured attributes and schema versions."
      />
      <CategoriesManager categories={categories} />
    </div>
  );
}
