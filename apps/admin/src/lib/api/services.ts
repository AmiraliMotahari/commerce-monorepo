import "server-only";

import { BackendRequestError } from "@shop/server/backend";
import { withService } from "@shop/server/service";
import { writeAdminSession } from "../auth/session";
import { adminRead, adminWrite } from "./admin";
import { getBackendClient } from "./backend";
import type {
  CategoryResponse,
  CategorySchemaResponse,
  LoginRequest,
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

export function loginAdmin(input: LoginRequest) {
  return withService(
    "loginAdmin",
    async () => {
      const client = getBackendClient();
      const loginResult = await client.request<void>({
        method: "POST",
        path: "/api/v1/auth/login",
        body: input,
      });

      const initialSessionKey = loginResult.sessionKey;
      if (!initialSessionKey) {
        throw new BackendRequestError(
          "The backend did not return a session key.",
          { code: "UNKNOWN" },
        );
      }

      const profileResult = await client.request<ProfileResponse>({
        method: "GET",
        path: "/api/v1/users/me",
        sessionKey: initialSessionKey,
      });

      const sessionKey = profileResult.sessionKey ?? initialSessionKey;
      const profile = profileResult.data;

      if (profile.role !== "admin") {
        await client
          .request<void>({
            method: "POST",
            path: "/api/v1/auth/logout",
            sessionKey,
          })
          .catch(() => undefined);

        throw new BackendRequestError(
          "This account does not have admin access.",
          {
            status: 403,
            code: "FORBIDDEN",
          },
        );
      }

      return { sessionKey, profile };
    },
    "Could not sign in right now. Try again.",
  );
}

export function logoutAdmin(sessionKey?: string) {
  return withService("logoutAdmin", async () => {
    if (!sessionKey) return;

    await getBackendClient().request<void>({
      method: "POST",
      path: "/api/v1/auth/logout",
      sessionKey,
    });
  });
}

export function listCategories(sessionKey: string) {
  return withService("listCategories", () =>
    adminRead<CategoryResponse[]>(sessionKey, {
      method: "GET",
      path: "/api/v1/categories",
    }),
  );
}

export function createCategory(sessionKey: string, input: { name: string }) {
  return withService("createCategory", () =>
    adminWrite<CategoryResponse>(sessionKey, {
      method: "POST",
      path: "/api/v1/categories",
      body: input,
    }),
  );
}

export function updateCategory(
  sessionKey: string,
  categoryId: string,
  input: { name: string },
) {
  return withService("updateCategory", () =>
    adminWrite<void>(sessionKey, {
      method: "PUT",
      path: `/api/v1/categories/${encode(categoryId)}`,
      body: input,
    }),
  );
}

export function deleteCategory(sessionKey: string, categoryId: string) {
  return withService("deleteCategory", () =>
    adminWrite<void>(sessionKey, {
      method: "DELETE",
      path: `/api/v1/categories/${encode(categoryId)}`,
    }),
  );
}

export function listProducts(sessionKey: string, input: ProductListRequest) {
  return withService("listProducts", () =>
    adminRead<PagedResponse<ProductSummaryResponse>>(sessionKey, {
      method: "GET",
      path: "/api/v1/products",
      query: {
        PageNumber: input.page,
        PageSize: input.pageSize,
        CategoryId: input.categoryId,
        GlobalSearch: input.search,
      },
    }),
  );
}

export function getProduct(sessionKey: string, productId: string) {
  return withService("getProduct", () =>
    adminRead<ProductResponse>(sessionKey, {
      method: "GET",
      path: `/api/v1/products/${encode(productId)}`,
    }),
  );
}

export function createProduct(sessionKey: string, input: ProductRequest) {
  return withService("createProduct", () =>
    adminWrite<ProductResponse>(sessionKey, {
      method: "POST",
      path: "/api/v1/products",
      body: input,
    }),
  );
}

export function updateProduct(
  sessionKey: string,
  productId: string,
  input: ProductRequest,
) {
  return withService("updateProduct", () =>
    adminWrite<void>(sessionKey, {
      method: "PUT",
      path: `/api/v1/products/${encode(productId)}`,
      body: input,
    }),
  );
}

export function deleteProduct(sessionKey: string, productId: string) {
  return withService("deleteProduct", () =>
    adminWrite<void>(sessionKey, {
      method: "DELETE",
      path: `/api/v1/products/${encode(productId)}`,
    }),
  );
}

export function createStructuredProduct(
  sessionKey: string,
  input: StructuredProductRequest,
) {
  return withService("createStructuredProduct", () =>
    adminWrite<ProductResponse>(sessionKey, {
      method: "POST",
      path: "/api/v1/products/structured",
      body: input,
    }),
  );
}

export function updateStructuredProduct(
  sessionKey: string,
  productId: string,
  input: StructuredProductUpdateRequest,
) {
  return withService("updateStructuredProduct", () =>
    adminWrite<void>(sessionKey, {
      method: "PUT",
      path: `/api/v1/products/${encode(productId)}/structured`,
      body: input,
    }),
  );
}

export function addProductVariant(
  sessionKey: string,
  productId: string,
  input: ProductVariantRequest,
) {
  return withService("addProductVariant", () =>
    adminWrite<ProductVariantResponse>(sessionKey, {
      method: "POST",
      path: `/api/v1/products/${encode(productId)}/variants`,
      body: input,
    }),
  );
}

export function updateProductVariant(
  sessionKey: string,
  productId: string,
  variantId: string,
  input: ProductVariantUpdateRequest,
) {
  return withService("updateProductVariant", () =>
    adminWrite<void>(sessionKey, {
      method: "PUT",
      path: `/api/v1/products/${encode(productId)}/variants/${encode(variantId)}`,
      body: input,
    }),
  );
}

export function setProductStock(
  sessionKey: string,
  productId: string,
  quantity: number,
) {
  return withService("setProductStock", () =>
    adminWrite<void>(sessionKey, {
      method: "PUT",
      path: `/api/v1/products/${encode(productId)}/stock`,
      body: { quantity },
    }),
  );
}

export function addProductImage(
  sessionKey: string,
  productId: string,
  content: string,
) {
  return withService("addProductImage", async () => {
    const result = await getBackendClient().request<{ id: string }>({
      method: "POST",
      path: `/api/v1/products/${encode(productId)}/images`,
      body: { content },
      sessionKey,
    });

    if (result.sessionKey) {
      try {
        await writeAdminSession(result.sessionKey);
      } catch {
        void 0;
      }
    }

    return result.data;
  });
}

export function getProductImage(
  sessionKey: string,
  productId: string,
  imageId: string,
) {
  return withService("getProductImage", async () => {
    const result = await getBackendClient().request<ArrayBuffer>({
      method: "GET",
      path: `/api/v1/products/${encode(productId)}/images/${encode(imageId)}`,
      sessionKey,
      responseType: "arraybuffer",
    });

    const contentType =
      typeof result.headers["content-type"] === "string"
        ? result.headers["content-type"]
        : undefined;

    return { data: result.data, contentType };
  });
}

export function listAdminOrders(sessionKey: string, input: PagedRequest) {
  return withService("listAdminOrders", () =>
    adminRead<PagedResponse<OrderSummaryResponse>>(sessionKey, {
      method: "GET",
      path: "/api/v1/admin/orders",
      query: {
        PageNumber: input.page,
        PageSize: input.pageSize,
      },
    }),
  );
}

export function getAdminOrder(sessionKey: string, orderId: string) {
  return withService("getAdminOrder", () =>
    adminRead<OrderResponse>(sessionKey, {
      method: "GET",
      path: `/api/v1/admin/orders/${encode(orderId)}`,
    }),
  );
}

export function updateOrderStatus(
  sessionKey: string,
  orderId: string,
  status: OrderStatus,
) {
  return withService("updateOrderStatus", () =>
    adminWrite<void>(sessionKey, {
      method: "PATCH",
      path: `/api/v1/admin/orders/${encode(orderId)}/status`,
      body: { status },
    }),
  );
}

export function getCategorySchema(
  sessionKey: string,
  categoryId: string,
  version: number,
) {
  return withService("getCategorySchema", () =>
    adminRead<CategorySchemaResponse>(sessionKey, {
      method: "GET",
      path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}`,
    }),
  );
}

export function getCurrentCategorySchema(
  sessionKey: string,
  categoryId: string,
) {
  return withService("getCurrentCategorySchema", async () => {
    const maxVersion = 200;

    for (let version = 1; version <= maxVersion; version += 1) {
      try {
        const schema = await adminRead<CategorySchemaResponse>(sessionKey, {
          method: "GET",
          path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}`,
        });
        if (schema.is_default) return schema;
      } catch (error) {
        if (error instanceof BackendRequestError && error.status === 404) {
          return null;
        }
        throw error;
      }
    }

    throw new BackendRequestError(
      "Could not locate the current category schema.",
      { code: "UNAVAILABLE" },
    );
  });
}

export function createCategorySchema(
  sessionKey: string,
  categoryId: string,
  definition: Record<string, unknown>,
) {
  return withService("createCategorySchema", () =>
    adminWrite<CategorySchemaResponse>(sessionKey, {
      method: "POST",
      path: `/api/v1/categories/${encode(categoryId)}/schemas`,
      body: { definition },
    }),
  );
}

export function publishCategorySchema(
  sessionKey: string,
  categoryId: string,
  version: number,
) {
  return withService("publishCategorySchema", () =>
    adminWrite<void>(sessionKey, {
      method: "POST",
      path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}/publish`,
    }),
  );
}

export function deprecateCategorySchema(
  sessionKey: string,
  categoryId: string,
  version: number,
) {
  return withService("deprecateCategorySchema", () =>
    adminWrite<void>(sessionKey, {
      method: "POST",
      path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}/deprecate`,
    }),
  );
}

export function compareCategorySchema(
  sessionKey: string,
  categoryId: string,
  version: number,
  baselineVersion: number,
) {
  return withService("compareCategorySchema", () =>
    adminRead<SchemaCompatibilityResponse>(sessionKey, {
      method: "GET",
      path: `/api/v1/categories/${encode(categoryId)}/schemas/${version}/compatibility/${baselineVersion}`,
    }),
  );
}

export function getProfile(sessionKey: string) {
  return withService("getProfile", () =>
    adminRead<ProfileResponse>(sessionKey, {
      method: "GET",
      path: "/api/v1/users/me",
    }),
  );
}

export function updateProfile(sessionKey: string, input: { name: string }) {
  return withService("updateProfile", () =>
    adminWrite<void>(sessionKey, {
      method: "PUT",
      path: "/api/v1/users/me",
      body: input,
    }),
  );
}

export function changePassword(
  sessionKey: string,
  input: { current_password: string; new_password: string },
) {
  return withService("changePassword", () =>
    adminWrite<void>(sessionKey, {
      method: "POST",
      path: "/api/v1/users/me/change-password",
      body: input,
    }),
  );
}
