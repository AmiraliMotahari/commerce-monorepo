import { NextResponse } from "next/server";
import {
  allCollection,
  collections,
  menus,
  pages,
  products,
} from "./data";
import type { Cart, Collection, Menu, Order, Page, Product, ReturnRequest, SupportTicket, TicketCategory, TicketMessage } from "./types";

const HIDDEN_HOMEPAGE_FEATURED_ITEMS = "hidden-homepage-featured-items";
const HIDDEN_HOMEPAGE_CAROUSEL = "hidden-homepage-carousel";

type SortOptions = {
  sortKey?: string;
  reverse?: boolean;
};

const sortProducts = (items: Product[], { sortKey, reverse }: SortOptions) => {
  const sorted = [...items];

  switch (sortKey) {
    case "PRICE":
      sorted.sort(
        (a, b) =>
          Number(a.priceRange.minVariantPrice.amount) -
          Number(b.priceRange.minVariantPrice.amount),
      );
      break;
    case "CREATED_AT":
      sorted.sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
      break;
    case "TITLE":
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "BEST_SELLING":
      sorted.sort((a, b) => b.tags.length - a.tags.length);
      break;
    default:
      break;
  }

  return reverse ? sorted.reverse() : sorted;
};

const collectionProducts = (handle: string): Product[] => {
  if (handle === HIDDEN_HOMEPAGE_FEATURED_ITEMS) {
    return products.filter((product) => product.tags.includes("featured"));
  }

  if (handle === HIDDEN_HOMEPAGE_CAROUSEL) {
    return products.filter((product) => product.tags.includes("carousel"));
  }

  if (!handle || handle === "all") {
    return products;
  }

  return products.filter((product) => product.tags.includes(handle));
};

export async function getCollection(
  handle: string,
): Promise<Collection | undefined> {
  if (!handle || handle === "all") {
    return allCollection;
  }

  return collections.find((collection) => collection.handle === handle);
}

export async function getCollections(): Promise<Collection[]> {
  return [allCollection, ...collections];
}

export type ProductFilters = {
  minPrice?: number;
  maxPrice?: number;
  availableOnly?: boolean;
  attrs?: Record<string, string[]>;
};

const priceOf = (product: Product) =>
  Number(product.priceRange.minVariantPrice.amount);

const applyFilters = (
  items: Product[],
  { minPrice, maxPrice, availableOnly, attrs }: ProductFilters = {},
): Product[] =>
  items.filter((product) => {
    if (minPrice !== undefined && priceOf(product) < minPrice) return false;
    if (maxPrice !== undefined && priceOf(product) > maxPrice) return false;
    if (availableOnly && !product.availableForSale) return false;

    if (attrs) {
      for (const [key, values] of Object.entries(attrs)) {
        if (!values.length) continue;
        const keyLower = key.toLowerCase();
        // OR within an attribute, AND across attributes
        const matchesAny = values.some((value) => {
          const needle = value.toLowerCase();
          if (keyLower === "brand") {
            return product.brand?.toLowerCase() === needle;
          }
          return (
            product.tags.some((tag) => tag.toLowerCase() === needle) ||
            product.variants.some((variant) =>
              variant.selectedOptions.some(
                (option) =>
                  option.name.toLowerCase() === keyLower &&
                  option.value.toLowerCase() === needle,
              ),
            )
          );
        });
        if (!matchesAny) return false;
      }
    }

    return true;
  });

export async function getCollectionProducts({
  collection,
  reverse,
  sortKey,
  filters,
}: {
  collection: string;
  reverse?: boolean;
  sortKey?: string;
  filters?: ProductFilters;
}): Promise<Product[]> {
  return sortProducts(applyFilters(collectionProducts(collection), filters), {
    reverse,
    sortKey,
  });
}

export async function getProducts({
  query,
  reverse,
  sortKey,
  filters,
}: {
  query?: string;
  reverse?: boolean;
  sortKey?: string;
  filters?: ProductFilters;
}): Promise<Product[]> {
  const search = query?.trim().toLowerCase();

  const matches = search
    ? products.filter((product) =>
        [product.title, product.description, ...product.tags]
          .join(" ")
          .toLowerCase()
          .includes(search),
      )
    : products;

  return sortProducts(applyFilters(matches, filters), { reverse, sortKey });
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  return products.find((product) => product.handle === handle);
}

export async function getProductRecommendations(
  productId: string,
): Promise<Product[]> {
  return products.filter((product) => product.id !== productId).slice(0, 4);
}

export async function getMenu(handle: string): Promise<Menu[]> {
  return menus[handle] ?? [];
}

export async function getPage(handle: string): Promise<Page | undefined> {
  return pages.find((page) => page.handle === handle);
}

export async function getPages(): Promise<Page[]> {
  return pages;
}

const emptyCart = (): Cart => ({
  id: "placeholder-cart",
  checkoutUrl: "/checkout",
  totalQuantity: 0,
  lines: [],
  cost: {
    subtotalAmount: { amount: "0.00", currencyCode: "USD" },
    totalAmount: { amount: "0.00", currencyCode: "USD" },
    totalTaxAmount: { amount: "0.00", currencyCode: "USD" },
  },
});

const cart = emptyCart();
let lineCounter = 1;

const findVariant = (merchandiseId: string) => {
  for (const product of products) {
    const variant = product.variants.find((item) => item.id === merchandiseId);

    if (variant) {
      return { product, variant };
    }
  }

  return undefined;
};

const recalculateCart = () => {
  const totalQuantity = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  const totalAmount = cart.lines.reduce(
    (sum, line) => sum + Number(line.cost.totalAmount.amount),
    0,
  );
  const currencyCode = cart.lines[0]?.cost.totalAmount.currencyCode ?? "USD";

  cart.totalQuantity = totalQuantity;
  cart.cost = {
    subtotalAmount: { amount: totalAmount.toFixed(2), currencyCode },
    totalAmount: { amount: totalAmount.toFixed(2), currencyCode },
    totalTaxAmount: { amount: "0.00", currencyCode },
  };
};

export async function createCart(): Promise<Cart> {
  return cart;
}

export async function getCart(): Promise<Cart | undefined> {
  return cart;
}

export async function clearCart(): Promise<Cart> {
  cart.lines = [];
  recalculateCart();
  return cart;
}

export async function addToCart(
  lines: { merchandiseId: string; quantity: number }[],
): Promise<Cart> {
  for (const { merchandiseId, quantity } of lines) {
    const found = findVariant(merchandiseId);

    if (!found) {
      continue;
    }

    const existing = cart.lines.find(
      (line) => line.merchandise.id === merchandiseId,
    );

    if (existing) {
      existing.quantity += quantity;
      existing.cost.totalAmount = {
        amount: (Number(found.variant.price.amount) * existing.quantity).toFixed(
          2,
        ),
        currencyCode: found.variant.price.currencyCode,
      };
    } else {
      cart.lines.push({
        id: `line-${lineCounter++}`,
        quantity,
        cost: {
          totalAmount: {
            amount: (Number(found.variant.price.amount) * quantity).toFixed(2),
            currencyCode: found.variant.price.currencyCode,
          },
        },
        merchandise: {
          id: found.variant.id,
          title: found.variant.title,
          selectedOptions: found.variant.selectedOptions,
          product: {
            id: found.product.id,
            handle: found.product.handle,
            title: found.product.title,
            featuredImage: found.product.featuredImage,
          },
        },
      });
    }
  }

  recalculateCart();
  return cart;
}

export async function removeFromCart(lineIds: string[]): Promise<Cart> {
  cart.lines = cart.lines.filter(
    (line) => !line.id || !lineIds.includes(line.id),
  );
  recalculateCart();
  return cart;
}

export async function updateCart(
  lines: { id: string; merchandiseId: string; quantity: number }[],
): Promise<Cart> {
  for (const { id, quantity } of lines) {
    const line = cart.lines.find((item) => item.id === id);

    if (!line) {
      continue;
    }

    if (quantity <= 0) {
      cart.lines = cart.lines.filter((item) => item.id !== id);
      continue;
    }

    const found = findVariant(line.merchandise.id);

    line.quantity = quantity;

    if (found) {
      line.cost.totalAmount = {
        amount: (Number(found.variant.price.amount) * quantity).toFixed(2),
        currencyCode: found.variant.price.currencyCode,
      };
    }
  }

  recalculateCart();
  return cart;
}

const orders: Order[] = [];
let orderCounter = 1001;

const randomToken = () => `tok_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

export async function createOrder(order: Omit<Order, "id" | "createdAt" | "accessToken" | "events">): Promise<Order> {
  const createdAt = new Date().toISOString();
  const created: Order = {
    ...order,
    id: `ORD-${orderCounter++}`,
    accessToken: randomToken(),
    createdAt,
    events: [{ label: "Order received", at: createdAt }],
    shippingInfo: order.shippingMethod
      ? {
          recipient: order.shippingAddress.name,
          shipmentNumber: `SHP-${1000 + orderCounter}`,
          deliveryEstimate: order.shippingMethod.eta,
        }
      : undefined,
  };
  orders.unshift(created);
  return created;
}

export async function getOrder(id: string): Promise<Order | undefined> {
  return orders.find((order) => order.id === id);
}

export async function verifyOrderAccess(
  id: string,
  token?: string,
): Promise<Order | undefined> {
  const order = orders.find((o) => o.id === id);
  if (!order) return undefined;
  if (!token || token !== order.accessToken) return undefined;
  return order;
}

export async function findOrderByReferenceAndEmail(
  reference: string,
  email: string,
): Promise<Order | undefined> {
  const ref = reference.trim().toUpperCase();
  const mail = email.trim().toLowerCase();
  return orders.find(
    (o) => o.id.toUpperCase() === ref && o.contact.email.trim().toLowerCase() === mail,
  );
}

const returns: ReturnRequest[] = [];

export async function verifyReturnAccess(id: string, token?: string): Promise<ReturnRequest | undefined> {
  const r = returns.find((x) => x.id === id);
  if (!r || !token || token !== r.accessToken) return undefined;
  return r;
}
let returnCounter = 1;

export async function createReturn(
  request: Omit<ReturnRequest, "id" | "createdAt" | "events" | "status" | "refundStatus" | "accessToken"> & { accessToken: string },
): Promise<ReturnRequest> {
  const createdAt = new Date().toISOString();
  const created: ReturnRequest = {
    ...request,
    id: `RET-${returnCounter++}`,
    createdAt,
    status: "requested",
    refundStatus: "not_requested",
    events: [{ label: "Return requested", at: createdAt }],
  };
  returns.unshift(created);
  return created;
}

export async function getReturnsForEmail(email: string): Promise<ReturnRequest[]> {
  const mail = email.trim().toLowerCase();
  const mine = orders.filter((o) => o.contact.email.trim().toLowerCase() === mail).map((o) => o.id);
  return returns.filter((r) => mine.includes(r.orderId));
}

export async function getTicketsForEmail(email: string): Promise<SupportTicket[]> {
  const mail = email.trim().toLowerCase();
  return tickets.filter((t) => t.customerEmail.trim().toLowerCase() === mail);
}

export async function getReturn(id: string): Promise<ReturnRequest | undefined> {
  return returns.find((r) => r.id === id);
}

export async function revalidate(): Promise<NextResponse> {
  return NextResponse.json({
    status: 200,
    message:
      "Revalidation is disabled while running on placeholder data. No Shopify store is connected.",
  });
}


const tickets: SupportTicket[] = [];
let ticketCounter = 1;
let messageCounter = 1;

const randomTicketToken = () => `tkt_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

export async function createTicket(input: {
  customerName: string;
  customerEmail: string;
  orderReference?: string;
  subject: string;
  category: TicketCategory;
  message: string;
  attachments?: SupportTicket["attachments"];
}): Promise<SupportTicket> {
  const createdAt = new Date().toISOString();
  const ticket: SupportTicket = {
    id: `TKT-${ticketCounter++}`,
    accessToken: randomTicketToken(),
    createdAt,
    status: "open",
    category: input.category,
    subject: input.subject,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    orderReference: input.orderReference,
    attachments: input.attachments,
    messages: [
      { id: `msg-${messageCounter++}`, author: "customer", body: input.message, at: createdAt, attachments: input.attachments },
    ],
  };
  tickets.unshift(ticket);
  return ticket;
}

export async function verifyTicketAccess(id: string, token?: string): Promise<SupportTicket | undefined> {
  const t = tickets.find((x) => x.id === id);
  if (!t || !token || token !== t.accessToken) return undefined;
  return t;
}

export async function addTicketMessage(
  id: string,
  message: { body: string; attachments?: SupportTicket["attachments"] },
  author: TicketMessage["author"] = "customer",
): Promise<SupportTicket | undefined> {
  const t = tickets.find((x) => x.id === id);
  if (!t) return undefined;
  t.messages.push({ id: `msg-${messageCounter++}`, author, body: message.body, at: new Date().toISOString(), attachments: message.attachments });
  return t;
}

export async function findTicketByEmail(reference: string, email: string): Promise<SupportTicket | undefined> {
  const ref = reference.trim().toUpperCase();
  const mail = email.trim().toLowerCase();
  return tickets.find((t) => t.id.toUpperCase() === ref && t.customerEmail.trim().toLowerCase() === mail);
}


export async function getOrdersForEmail(email: string): Promise<Order[]> {
  const mail = email.trim().toLowerCase();
  return orders.filter((o) => o.contact.email.trim().toLowerCase() === mail);
}
