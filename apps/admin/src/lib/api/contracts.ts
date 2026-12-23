export type ShopRole = "customer" | "admin";

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type CatalogSchemaStatus = "draft" | "published" | "deprecated";

export type PagedResponse<T> = {
  items?: T[] | null;
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
};

export type CategoryResponse = {
  id: string;
  name?: string | null;
};

export type ProductSummaryResponse = {
  id: string;
  category_id: string;
  name?: string | null;
  price: number;
  stock: number;
};

export type ProductVariantResponse = {
  id: string;
  sku?: string | null;
  options?: unknown;
  price: number;
  available_quantity: number;
  is_active?: boolean;
};

export type ProductResponse = {
  id: string;
  category_id: string;
  name?: string | null;
  description?: string | null;
  price: number;
  stock: number;
  image_ids?: string[] | null;
  schema_version?: number | null;
  attributes?: unknown;
  variants?: ProductVariantResponse[] | null;
};

export type ProductRequest = {
  category_id: string;
  name: string;
  description?: string | null;
  price: number;
};

export type ProductVariantRequest = {
  sku: string;
  options: Record<string, unknown>;
  price: number;
  quantity: number;
};

export type ProductVariantUpdateRequest = {
  price: number;
  quantity: number;
  is_active: boolean;
};

export type StructuredProductRequest = {
  category_id: string;
  name: string;
  description?: string | null;
  attributes: Record<string, unknown>;
  variants: ProductVariantRequest[];
};

export type StructuredProductUpdateRequest = {
  name: string;
  description?: string | null;
  attributes: Record<string, unknown>;
};

export type OrderSummaryResponse = {
  id: string;
  status: OrderStatus;
  total: number;
  created_at: string;
};

export type OrderItemResponse = {
  product_id: string;
  name?: string | null;
  unit_price: number;
  quantity: number;
  variant_id: string;
};

export type ShippingAddressResponse = {
  recipient?: string | null;
  line?: string | null;
  city?: string | null;
  postal_code?: string | null;
};

export type OrderResponse = {
  id: string;
  status: OrderStatus;
  total: number;
  created_at: string;
  shipping_address?: ShippingAddressResponse;
  items?: OrderItemResponse[] | null;
};

export type CategorySchemaResponse = {
  category_id: string;
  version: number;
  status: CatalogSchemaStatus;
  is_default: boolean;
  definition: unknown;
};

export type SchemaCompatibilityResponse = {
  potentially_breaking: boolean;
  affected_products: number;
  affected_variants: number;
};

export type ProfileResponse = {
  id: string;
  email?: string | null;
  name?: string | null;
  role: ShopRole;
};

export type LoginRequest = {
  email: string;
  password: string;
};
