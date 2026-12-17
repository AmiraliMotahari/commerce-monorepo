export type SortFilterItem = {
  title: string;
  slug: string | null;
  sortKey: "RELEVANCE" | "BEST_SELLING" | "CREATED_AT" | "PRICE" | "TITLE";
  reverse: boolean;
};

export const defaultSort: SortFilterItem = {
  title: "Relevance",
  slug: null,
  sortKey: "RELEVANCE",
  reverse: false,
};

export const sorting: SortFilterItem[] = [
  defaultSort,
  {
    title: "Trending",
    slug: "trending-desc",
    sortKey: "BEST_SELLING",
    reverse: false,
  }, // asc
  {
    title: "Latest arrivals",
    slug: "latest-desc",
    sortKey: "CREATED_AT",
    reverse: true,
  },
  {
    title: "Price: Low to high",
    slug: "price-asc",
    sortKey: "PRICE",
    reverse: false,
  }, // asc
  {
    title: "Price: High to low",
    slug: "price-desc",
    sortKey: "PRICE",
    reverse: true,
  },
  {
    title: "Name",
    slug: "name-asc",
    sortKey: "TITLE",
    reverse: false,
  },
];

export const TAGS = {
  collections: "collections",
  products: "products",
  cart: "cart",
};

export const HIDDEN_PRODUCT_TAG = "nextjs-frontend-hidden";
export const DEFAULT_OPTION = "Default Title";

export type ShippingMethod = {
  id: string;
  name: string;
  description: string;
  amount: string;
  currencyCode: string;
  eta?: string;
};

export const SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: "standard",
    name: "Standard shipping",
    description: "Ships within 2 business days.",
    amount: "5.00",
    currencyCode: "USD",
    eta: "3–7 business days",
  },
  {
    id: "express",
    name: "Express shipping",
    description: "Faster delivery.",
    amount: "12.00",
    currencyCode: "USD",
    eta: "1–2 business days",
  },
  {
    id: "pickup",
    name: "Store pickup",
    description: "Collect from our store.",
    amount: "0.00",
    currencyCode: "USD",
    eta: "Ready in 1 hour",
  },
];

export const PAYMENT_METHODS = [
  { id: "online", name: "Online payment", description: "Pay securely with your card via our hosted payment provider." },
  { id: "bank_transfer", name: "Bank transfer", description: "Transfer to our bank account; order ships once received." },
  { id: "cash_on_delivery", name: "Cash on delivery", description: "Pay the courier when your order arrives." },
] as const;

export type Coupon = { code: string; percentOff: number };

export const COUPONS: Record<string, { percentOff?: number; expired?: boolean }> = {
  SAVE10: { percentOff: 10 },
  WELCOME10: { percentOff: 10 },
  OLD10: { percentOff: 10, expired: true },
};

export const BANK_TRANSFER_INSTRUCTIONS =
  "Transfer the total to: Bank — Example Bank; Account name — Shoppier; IBAN — XX00 0000 0000 0000; Reference — your order number. We ship once payment is received.";
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://localhost:3000";
export const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Shoppier";

export const RETURN_REASONS = [
  "Changed my mind",
  "Item arrived damaged",
  "Item not as described",
  "Wrong item received",
  "Defective / faulty",
  "Other",
];

export const TICKET_CATEGORIES = [
  { id: "order_issue", label: "Order issue" },
  { id: "payment_issue", label: "Payment issue" },
  { id: "shipping_and_delivery", label: "Shipping and delivery" },
  { id: "return_or_refund", label: "Return or refund" },
  { id: "product_question", label: "Product question" },
  { id: "general_inquiry", label: "General inquiry" },
  { id: "other", label: "Other" },
] as const;

export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const ALLOWED_ATTACHMENT_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "application/pdf"];
