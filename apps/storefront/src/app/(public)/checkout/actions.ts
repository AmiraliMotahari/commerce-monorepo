"use server";

import { COUPONS, SHIPPING_METHODS, TAGS } from "@/lib/constants";

import { clearCart, createOrder, getCart } from "@/lib/store";
import type { Address, OrderLine, PaymentMethod, PaymentStatus } from "@/lib/store/types";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

const str = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export async function placeOrder(prevState: unknown, formData: FormData) {
  const cart = await getCart();
  if (!cart || cart.lines.length === 0) {
    return "Your cart is empty.";
  }

  // validation at trust boundary
  const email = str(formData, "email");
  const name = str(formData, "name");
  const address1 = str(formData, "address1");
  const city = str(formData, "city");
  const country = str(formData, "country");
  if (!name) return "Full name is required.";
  if (!email || !email.includes("@")) return "A valid email is required.";
  if (!address1 || !city || !country) return "Shipping address is incomplete.";
  if (formData.get("acceptTerms") !== "on") return "You must accept the terms and conditions.";

  const paymentMethod = (str(formData, "paymentMethod") || "online") as PaymentMethod;
  if (!["online", "bank_transfer", "cash_on_delivery"].includes(paymentMethod)) {
    return "Invalid payment method.";
  }

  const shippingMethodId = str(formData, "shippingMethod") || "standard";
  const shippingMethod = SHIPPING_METHODS.find((m) => m.id === shippingMethodId);
  if (!shippingMethod) return "Selected shipping method is unavailable.";

  const currencyCode = cart.cost.totalAmount.currencyCode || "USD";
  const subtotal = Number(cart.cost.subtotalAmount.amount) || 0;

  const couponCode = str(formData, "couponCode").toUpperCase();
  const couponEntry = couponCode ? COUPONS[couponCode] : undefined;
  const discountPercent = couponEntry && !couponEntry.expired ? couponEntry.percentOff ?? 0 : 0;
  const discountAmount = (subtotal * discountPercent) / 100;

  const shippingAmount = Number(shippingMethod.amount) || 0;
  const taxAmount = 0;
  const total = Math.max(0, subtotal - discountAmount + shippingAmount + taxAmount);

  const shippingAddress: Address = {
    name,
    address1,
    address2: str(formData, "address2") || undefined,
    city,
    region: str(formData, "region") || undefined,
    postalCode: str(formData, "postalCode") || undefined,
    country,
    phone: str(formData, "phone") || undefined,
    instructions: str(formData, "instructions") || undefined,
  };

  const billingSame = formData.get("billingSame") === "on";
  const billingAddress: Address = billingSame
    ? shippingAddress
    : {
        name: str(formData, "billingName") || name,
        address1: str(formData, "billingAddress1") || address1,
        address2: str(formData, "billingAddress2") || undefined,
        city: str(formData, "billingCity") || city,
        region: str(formData, "billingRegion") || undefined,
        postalCode: str(formData, "billingPostalCode") || undefined,
        country: str(formData, "billingCountry") || country,
      };

  const lines: OrderLine[] = cart.lines.map((line) => ({
    title: line.merchandise.product.title,
    variantTitle: line.merchandise.title,
    quantity: line.quantity,
    unitPrice: { amount: (Number(line.cost.totalAmount.amount) / line.quantity).toFixed(2), currencyCode },
    totalPrice: line.cost.totalAmount,
    imageUrl: line.merchandise.product.featuredImage?.url,
    handle: line.merchandise.product.handle,
  }));

  const paymentStatus: PaymentStatus =
    paymentMethod === "cash_on_delivery" || paymentMethod === "bank_transfer" ? "unpaid" : "pending";

  const order = await createOrder({
    status: "received",
    paymentStatus,
    fulfillmentStatus: "unfulfilled",
    paymentMethod,
    shippingMethod: { name: shippingMethod.name, price: { amount: shippingAmount.toFixed(2), currencyCode }, eta: shippingMethod.eta },
    contact: { email, phone: str(formData, "phone") || undefined },
    shippingAddress,
    billingAddress,
    lines,
    currencyCode,
    subtotal: { amount: subtotal.toFixed(2), currencyCode },
    discount: { amount: discountAmount.toFixed(2), currencyCode },
    shipping: { amount: shippingAmount.toFixed(2), currencyCode },
    tax: { amount: taxAmount.toFixed(2), currencyCode },
    total: { amount: total.toFixed(2), currencyCode },
    discountCode: discountPercent ? couponCode : undefined,
  });

  await clearCart();
  updateTag(TAGS.cart);
  redirect(`/checkout/success?order=${order.id}&token=${order.accessToken}`);
}

