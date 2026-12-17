export type Maybe<T> = T | null;

export type Connection<T> = {
  edges: Array<Edge<T>>;
};

export type Edge<T> = {
  node: T;
};

export type Cart = {
  id: string | undefined;
  checkoutUrl: string;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount: Money;
  };
  lines: CartItem[];
  totalQuantity: number;
};

export type CartProduct = {
  id: string;
  handle: string;
  title: string;
  featuredImage: Image;
};

export type CartItem = {
  id: string | undefined;
  quantity: number;
  cost: {
    totalAmount: Money;
  };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: {
      name: string;
      value: string;
    }[];
    product: CartProduct;
  };
};

export type Collection = {
  handle: string;
  title: string;
  description: string;
  seo: SEO;
  updatedAt: string;
  path: string;
};

export type Image = {
  url: string;
  altText: string;
  width: number;
  height: number;
};

export type PaymentMethod = "online" | "bank_transfer" | "cash_on_delivery";

export type PaymentStatus = "paid" | "unpaid" | "pending";

export type Address = {
  name: string;
  email?: string;
  phone?: string;
  address1: string;
  address2?: string;
  city: string;
  region?: string;
  postalCode?: string;
  country: string;
  instructions?: string;
};

export type OrderLine = {
  title: string;
  variantTitle: string;
  quantity: number;
  unitPrice: Money;
  totalPrice: Money;
  imageUrl?: string;
  handle: string;
};

export type OrderShipping = {
  recipient: string;
  shipmentNumber?: string;
  trackingNumber?: string;
  carrier?: string;
  trackingUrl?: string;
  shippedAt?: string;
  deliveredAt?: string;
  deliveryStatus?: string;
  deliveryEstimate?: string;
};

export type OrderEvent = { label: string; at: string };

export type Order = {
  id: string;
  accessToken: string;
  createdAt: string;
  events: OrderEvent[];
  shippingInfo?: OrderShipping;
  status: string;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: string;
  paymentMethod: PaymentMethod;
  shippingMethod: { name: string; price: Money; eta?: string };
  contact: { email: string; phone?: string };
  shippingAddress: Address;
  billingAddress: Address;
  lines: OrderLine[];
  currencyCode: string;
  subtotal: Money;
  discount: Money;
  shipping: Money;
  tax: Money;
  total: Money;
  discountCode?: string;
};

export type ReturnStatus = "requested" | "approved" | "rejected" | "received" | "closed";

export type RefundStatus = "not_requested" | "pending" | "refunded";

export type ReturnReason = string;

export type ReturnRequestLine = {
  orderLineIndex: number;
  title: string;
  variantTitle: string;
  quantity: number;
  maxQuantity: number;
};

export type ReturnRequest = {
  id: string;
  accessToken: string;
  orderId: string;
  createdAt: string;
  status: ReturnStatus;
  refundStatus: RefundStatus;
  items: ReturnRequestLine[];
  reason: string;
  description?: string;
  merchantResponse?: string;
  instructions?: string;
  events: OrderEvent[];
};

export type TicketStatus = "open" | "in_progress" | "waiting_for_customer" | "resolved" | "closed";

export type TicketCategory =
  | "order_issue"
  | "payment_issue"
  | "shipping_and_delivery"
  | "return_or_refund"
  | "product_question"
  | "general_inquiry"
  | "other";

export type Attachment = { name: string; type: string; size: number };

export type TicketMessage = {
  id: string;
  author: "customer" | "merchant";
  body: string;
  at: string;
  attachments?: Attachment[];
};

export type SupportTicket = {
  id: string;
  accessToken: string;
  createdAt: string;
  status: TicketStatus;
  category: TicketCategory;
  subject: string;
  customerName: string;
  customerEmail: string;
  orderReference?: string;
  messages: TicketMessage[];
  attachments?: Attachment[];
};

export type Menu = {
  title: string;
  path: string;
};

export type Money = {
  amount: string;
  currencyCode: string;
};

export type Page = {
  id: string;
  title: string;
  handle: string;
  body: string;
  bodySummary: string;
  seo?: SEO;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  handle: string;
  availableForSale: boolean;
  title: string;
  brand?: string;
  description: string;
  descriptionHtml: string;
  options: ProductOption[];
  priceRange: {
    maxVariantPrice: Money;
    minVariantPrice: Money;
  };
  variants: ProductVariant[];
  featuredImage: Image;
  images: Image[];
  seo: SEO;
  tags: string[];
  updatedAt: string;
};

export type ProductOption = {
  id: string;
  name: string;
  values: string[];
};

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: {
    name: string;
    value: string;
  }[];
  price: Money;
  originalPrice?: Money;
};

export type SEO = {
  title: string;
  description: string;
};
