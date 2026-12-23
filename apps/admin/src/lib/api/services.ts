import "server-only";

import type { AdminSession } from "../auth/session";
import { adminRead, adminWrite } from "./admin";
import type {
  CategoryResponse,
  CategorySchemaResponse,
  OrderResponse,
  OrderStatus,
  OrderSummaryResponse,
  PagedResponse,
  ProductRequest,
  ProductResponse,
  ProductSummaryResponse,
  ProductVariantRequest,
  ProductVariantResponse,
  ProductVariantUpdateRequest,
  ProfileResponse,
  SchemaCompatibilityResponse,
  StructuredProductRequest,
  StructuredProductUpdateRequest,
} from "./contracts";

type PagedRequest = {
  page: number;
  pageSize: number;
};

type ProductListRequest = PagedRequest & {
  categoryId?: string;
  search?: string;
};

function encode(value: string) {
  return encodeURIComponent(value);
}

export function listCategories(session: AdminSession) {
  return adminRead<CategoryResponse[]>(session, {
    method: "GET",
    path: "/api/v1/categories",
  });
}

export function createCategory(session: AdminSession, input: { name: string }) {
  return adminWrite<CategoryResponse>(session, {
    method: "POST",
    path: "/api/v1/categories",
    body: input,
  });
}

export function updateCategory(
  session: AdminSession,
  categoryId: string,
  input: { name: string },
) {
  return adminWrite<void>(session, {
    method: "PUT",
    path: `/api/v1/categories/${encode(categoryId)}`,
    body: input,
  });
}

export function deleteCategory(session: AdminSession, categoryId: string) {
  return adminWrite<void>(session, {
    method: "DELETE",
    path: `/api/v1/categories/${encode(categoryId)}`,
  });
}

export function listProducts(
  session: AdminSession,
  input: ProductListRequest,
) {
  return adminRead<PagedResponse<ProductSummaryResponse>>(session, {
    method: "GET",
    path: "/api/v1/products",
    query: {
      PageNumber: input.page,
      PageSize: input.pageSize,
      CategoryId: input.categoryId,
      GlobalSearch: input.search,
    },
  });
}

export function getProduct(session: AdminSession, productId: string) {
  return adminRead<ProductResponse>(session, {
    method: "GET",
    path: `/api/v1/products/${encode(productId)}`,
  });
}

export function createProduct(
  session: AdminSession,
  input: ProductRequest,
) {
  return adminWrite<ProductResponse>(session, {
    method: "POST",
    path: "/api/v1/products",
    body: input,
  });
}

export function updateProduct(
  session: AdminSession,
  productId: string,
  input: ProductRequest,
) {
  return adminWrite<void>(session, {
    method: "PUT",
    path: `/api/v1/products/${encode(productId)}`,
    body: input,
  });
}

export function deleteProduct(session: AdminSession, productId: string) {
  return adminWrite<void>(session, {
    method: "DELETE",
    path: `/api/v1/products/${encode(productId)}`,
  });
}

export function createStructuredProduct(
  session: AdminSession,
  input: StructuredProductRequest,
) {
  return adminWrite<ProductResponse>(session, {
    method: "POST",
    path: "/api/v1/products/structured",
    body: input,
  });
}

export function updateStructuredProduct(
  session: AdminSession,
  productId: string,
  input: StructuredProductUpdateRequest,
) {
  return adminWrite<void>(session, {
    method: "PUT",
    path: `/api/v1/products/${encode(productId)}/structured`,
    body: input,
  });
}

export function addProductVariant(
  session: AdminSession,
  productId: string,
  input: ProductVariantRequest,
) {
  return adminWrite<ProductVariantResponse>(session, {
    method: "POST",
    path: `/api/v1/products/${encode(productId)}/variants`,
    body: input,
  });
}

export function updateProductVariant(
  session: AdminSession,
  productId: string,
  variantId: string,
  input: ProductVariantUpdateRequest,
) {
  return adminWrite<void>(session, {
    method: "PUT",
    path: `/api/v1/products/${encode(productId)}/variants/${encode(variantId)}`,
    body: input,
  });
}

export function setProductStock(
  session: AdminSession,
  productId: string,
  quantity: number,
) {
  return adminWrite<void>(session, {
    method: "PUT",
    path: `/api/v1/products/${encode(productId)}/stock`,
    body: { quantity },
  });
}

export function addProductImage(
  session: AdminSession,
  productId: string,
  content: string,
) {
  return adminWrite<{ id: string }>(session, {
    method: "POST",
    path: `/api/v1/products/${encode(productId)}/images`,
    body: { content },
  });
}

export function listAdminOrders(
  session: AdminSession,
  input: PagedRequest,
) {
  return adminRead<PagedResponse<OrderSummaryResponse>>(session, {
    method: "GET",
    path: "/api/v1/admin/orders",
    query: {
      PageNumber: input.page,
      PageSize: input.pageSize,
    },
  });
}

export function getAdminOrder(session: AdminSession, orderId: string) {
  return adminRead<OrderResponse>(session, {
    method: "GET",
    path: `/api/v1/admin/orders/${encode(orderId)}`,
  });
}

export function updateOrderStatus(
  session: AdminSession,
  orderId: string,
  status: OrderStatus,
) {
  return adminWrite<void>(session, {
    method: "PATCH",
    path: `/api/v1/admin/orders/${encode(orderId)}/status`,
    body: { status },
  });
}

export function getCategorySchema(
  session: AdminSession,
  categoryId: string,
  version: number,
) {
  return adminRead<CategorySchemaResponse>(session, {
    method: "GET",
    path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}`,
  });
}

export function createCategorySchema(
  session: AdminSession,
  categoryId: string,
  definition: Record<string, unknown>,
) {
  return adminWrite<CategorySchemaResponse>(session, {
    method: "POST",
    path: `/api/v1/categories/${encode(categoryId)}/schemas`,
    body: { definition },
  });
}

export function publishCategorySchema(
  session: AdminSession,
  categoryId: string,
  version: number,
) {
  return adminWrite<void>(session, {
    method: "POST",
    path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}/publish`,
  });
}

export function deprecateCategorySchema(
  session: AdminSession,
  categoryId: string,
  version: number,
) {
  return adminWrite<void>(session, {
    method: "POST",
    path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}/deprecate`,
  });
}

export function compareCategorySchema(
  session: AdminSession,
  categoryId: string,
  version: number,
  baselineVersion: number,
) {
  return adminRead<SchemaCompatibilityResponse>(session, {
    method: "GET",
    path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}/compatibility/${baselineVersion}`,
  });
}

export function getProfile(session: AdminSession) {
  return adminRead<ProfileResponse>(session, {
    method: "GET",
    path: "/api/v1/users/me",
  });
}

export function updateProfile(session: AdminSession, input: { name: string }) {
  return adminWrite<void>(session, {
    method: "PUT",
    path: "/api/v1/users/me",
    body: input,
  });
}

export function changePassword(
  session: AdminSession,
  input: { current_password: string; new_password: string },
) {
  return adminWrite<void>(session, {
    method: "POST",
    path: "/api/v1/users/me/change-password",
    body: input,
  });
}
