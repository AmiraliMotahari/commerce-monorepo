"use client";

import { useCart } from "@/components/cart/cart-context";
import { CouponCode } from "@/components/cart/coupon-code";
import Price from "@/components/price";
import { Button } from "@shop/ui/components/button";
import { Checkbox } from "@shop/ui/components/checkbox";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";
import { BANK_TRANSFER_INSTRUCTIONS, DEFAULT_OPTION, PAYMENT_METHODS, SHIPPING_METHODS } from "@/lib/constants";
import type { PaymentMethod } from "@/lib/store/types";
import { placeOrder } from "./actions";
import { useAuth, type SavedAddress } from "@/lib/auth";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";

const fieldClass = "w-full";

function Field({
  label,
  name,
  required,
  type = "text",
  autoComplete,
  placeholder,
  hint,
  defaultValue,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
  defaultValue?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : <span className="text-muted-foreground"> (optional)</span>}
      </Label>
      <Input id={name} name={name} type={type} required={required} autoComplete={autoComplete} placeholder={placeholder} defaultValue={defaultValue} className={fieldClass} />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export default function CheckoutPage() {
  const { cart, coupon, discountAmount } = useCart();
  const { session } = useAuth();
  const [error, formAction, pending] = useActionState(placeOrder, null);
  const savedAddresses = session?.user.addresses ?? [];
  const [selectedShippingId, setSelectedShippingId] = useState<string>("");
  const shippingPicked: SavedAddress | undefined = selectedShippingId === "new"
    ? undefined
    : savedAddresses.find((a) => a.id === selectedShippingId)
      ?? savedAddresses.find((a) => a.isDefault)
      ?? savedAddresses[0];
  const [billingSame, setBillingSame] = useState(true);
  const [shippingId, setShippingId] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("online");

  if (!cart || cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-(--breakpoint-2xl) px-4 py-20 text-center">
        <h1 className="mb-4 text-3xl font-bold">Your cart is empty</h1>
        <Button asChild>
          <Link href="/search">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  const currencyCode = cart.cost.totalAmount.currencyCode;
  const subtotal = Number(cart.cost.subtotalAmount.amount);
  const shippingMethod = SHIPPING_METHODS.find((m) => m.id === shippingId) ?? SHIPPING_METHODS[0];
  const shippingAmount = Number(shippingMethod?.amount ?? 0);
  const tax = 0;
  const total = Math.max(0, subtotal - discountAmount + shippingAmount + tax);

  return (
    <div className="mx-auto max-w-(--breakpoint-2xl) px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold">Checkout</h1>
      <p className="-mt-6 mb-8 text-sm text-muted-foreground">Guest checkout — no account required. 
        {" "}
        <Link href="/cart" className="underline">Edit cart</Link>
      </p>

      <form action={formAction} className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {error ? (
            <p role="alert" className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <input type="hidden" name="couponCode" value={coupon?.code ?? ""} />
          <input type="hidden" name="shippingMethod" value={shippingId} />
          <input type="hidden" name="paymentMethod" value={paymentMethod} />

          <fieldset className="space-y-4 rounded-lg border p-4">
            <legend className="px-1 text-lg font-semibold">Contact information</legend>
            <Field label="Email" name="email" type="email" required autoComplete="email" />
            <Field label="Phone number" name="phone" type="tel" autoComplete="tel" hint="Used for delivery updates." />
            <div className="flex items-center gap-2">
              <Checkbox id="marketing" name="marketing" />
              <Label htmlFor="marketing" className="text-sm font-normal">
                Email me offers and news. (optional — separate from order updates)
              </Label>
            </div>
            <p className="text-xs text-muted-foreground">
              See our <Link href="/privacy" className="underline">Privacy Policy</Link>.
            </p>
          </fieldset>

          <fieldset className="space-y-4 rounded-lg border p-4">
            <legend className="px-1 text-lg font-semibold">Shipping address</legend>
            {savedAddresses.length ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="savedShipping">Use a saved address</Label>
                <select id="savedShipping" value={selectedShippingId === "new" ? "new" : (selectedShippingId || shippingPicked?.id || "new")} onChange={(e) => setSelectedShippingId(e.target.value)} className="w-full rounded-md border bg-background px-3 py-2 text-sm">
                  {savedAddresses.map((a) => <option key={a.id} value={a.id}>{(a.label || a.name)}{a.isDefault ? " (default)" : ""} — {[a.address1, a.city].filter(Boolean).join(", ")}</option>)}
                  <option value="new">Enter a new address</option>
                </select>
                <Link href="/dashboard/addresses" className="text-xs text-muted-foreground underline">Manage saved addresses</Link>
              </div>
            ) : null}
            <fieldset key={shippingPicked?.id ?? "new-shipping"} className="space-y-4">
            <Field label="Full name" name="name" required autoComplete="name" defaultValue={shippingPicked?.name ?? session?.user.name ?? ""} />
            <Field label="Country" name="country" required autoComplete="country-name" placeholder="Country" defaultValue={shippingPicked?.country ?? ""} />
            <Field label="Address line 1" name="address1" required autoComplete="address-line1" defaultValue={shippingPicked?.address1 ?? ""} />
            <Field label="Address line 2" name="address2" autoComplete="address-line2" defaultValue={shippingPicked?.address2 ?? ""} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="City / locality" name="city" required autoComplete="address-level2" defaultValue={shippingPicked?.city ?? ""} />
              <Field label="Region / state / province" name="region" autoComplete="address-level1" hint="If applicable" defaultValue={shippingPicked?.region ?? ""} />
            </div>
            <Field label="Postal code" name="postalCode" autoComplete="postal-code" hint="If applicable" defaultValue={shippingPicked?.postalCode ?? ""} />
            <Field label="Additional delivery instructions" name="instructions" hint="Optional" />
            </fieldset>
          </fieldset>

          <fieldset className="space-y-4 rounded-lg border p-4">
            <legend className="px-1 text-lg font-semibold">Billing address</legend>
            <div className="flex items-center gap-2">
              <Checkbox id="billingSame" name="billingSame" checked={billingSame} onCheckedChange={(c) => setBillingSame(c === true)} />
              <Label htmlFor="billingSame" className="text-sm font-normal">Same as shipping address</Label>
            </div>
            {!billingSame ? (
              <div className="space-y-4">
                <Field label="Full name" name="billingName" required autoComplete="name" />
                <Field label="Country" name="billingCountry" required autoComplete="country-name" />
                <Field label="Address line 1" name="billingAddress1" required autoComplete="address-line1" />
                <Field label="Address line 2" name="billingAddress2" autoComplete="address-line2" />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="City / locality" name="billingCity" required autoComplete="address-level2" />
                  <Field label="Region / state / province" name="billingRegion" autoComplete="address-level1" hint="If applicable" />
                </div>
                <Field label="Postal code" name="billingPostalCode" autoComplete="postal-code" hint="If applicable" />
              </div>
            ) : null}
          </fieldset>

          <fieldset className="space-y-3 rounded-lg border p-4">
            <legend className="px-1 text-lg font-semibold">Shipping method</legend>
            {SHIPPING_METHODS.length === 0 ? (
              <p className="text-sm text-muted-foreground">No shipping methods available for your address.</p>
            ) : (
              SHIPPING_METHODS.map((method) => (
                <label key={method.id} className="flex cursor-pointer items-start gap-3 rounded-md border p-3 has-[:checked]:border-primary">
                  <input
                    type="radio"
                    name="shippingMethodChoice"
                    value={method.id}
                    checked={shippingId === method.id}
                    onChange={() => setShippingId(method.id)}
                    className="mt-1"
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{method.name}</span>
                    <span className="block text-xs text-muted-foreground">{method.description}</span>
                    {method.eta ? <span className="block text-xs text-muted-foreground">Estimated: {method.eta}</span> : null}
                  </span>
                  <span className="text-sm font-medium">
                    {Number(method.amount) === 0 ? "Free" : <Price amount={method.amount} currencyCode={method.currencyCode} />}
                  </span>
                </label>
              ))
            )}
          </fieldset>

          <fieldset className="space-y-3 rounded-lg border p-4">
            <legend className="px-1 text-lg font-semibold">Payment method</legend>
            {PAYMENT_METHODS.map((method) => (
              <label key={method.id} className="flex cursor-pointer items-start gap-3 rounded-md border p-3 has-[:checked]:border-primary">
                <input
                  type="radio"
                  name="paymentMethodChoice"
                  value={method.id}
                  checked={paymentMethod === method.id}
                  onChange={() => setPaymentMethod(method.id as PaymentMethod)}
                  className="mt-1"
                />
                <span className="flex-1">
                  <span className="block text-sm font-medium">{method.name}</span>
                  <span className="block text-xs text-muted-foreground">{method.description}</span>
                </span>
              </label>
            ))}

            {paymentMethod === "online" ? (
              <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
                Secure payment continues on our hosted payment provider. No card details are collected here.
              </p>
            ) : null}
            {paymentMethod === "bank_transfer" ? (
              <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">{BANK_TRANSFER_INSTRUCTIONS}</p>
            ) : null}
            {paymentMethod === "cash_on_delivery" ? (
              <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
                Pay the courier on delivery. Any merchant-configured fee would be added before you place the order; check the total.
              </p>
            ) : null}
          </fieldset>

          <fieldset className="space-y-3 rounded-lg border p-4">
            <legend className="px-1 text-lg font-semibold">Final confirmation</legend>
            <div className="flex items-start gap-2">
              <Checkbox id="acceptTerms" name="acceptTerms" required />
              <Label htmlFor="acceptTerms" className="text-sm font-normal">
                I accept the <Link href="/terms" className="underline">Terms and Conditions</Link>.{" "}
                <span aria-hidden="true">*</span>
              </Label>
            </div>
            <p className="text-xs text-muted-foreground">
              See our <Link href="/privacy" className="underline">Privacy Policy</Link>.
            </p>
          </fieldset>
        </div>

        <aside className="h-fit rounded-lg border p-6 lg:sticky lg:top-4">
          <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
          <ul className="max-h-72 space-y-3 overflow-auto">
            {cart.lines.map((line) => (
              <li key={line.id ?? line.merchandise.id} className="flex items-center gap-3 text-sm">
                <div className="relative h-14 w-14 flex-none overflow-hidden rounded-md border bg-muted">
                  {line.merchandise.product.featuredImage?.url ? (
                    <Image src={line.merchandise.product.featuredImage.url} alt="" width={56} height={56} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{line.merchandise.product.title}</p>
                  {line.merchandise.title !== DEFAULT_OPTION ? (
                    <p className="text-xs text-muted-foreground">{line.merchandise.title}</p>
                  ) : null}
                  <p className="text-xs text-muted-foreground">Qty {line.quantity}</p>
                </div>
                <Price amount={line.cost.totalAmount.amount} currencyCode={line.cost.totalAmount.currencyCode} className="text-sm" />
              </li>
            ))}
          </ul>

          <div className="my-4">
            <CouponCode />
          </div>

          <div className="space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{subtotal.toFixed(2)} {currencyCode}</span></div>
            <div className="flex justify-between"><span>Discount{coupon ? ` (${coupon.code})` : ""}</span><span>-{discountAmount.toFixed(2)} {currencyCode}</span></div>
            <div className="flex justify-between"><span>Shipping{shippingMethod ? ` (${shippingMethod.name})` : ""}</span><span>{shippingAmount.toFixed(2)} {currencyCode}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{tax.toFixed(2)} {currencyCode}</span></div>
            <div className="flex justify-between border-t pt-2 text-base font-semibold"><span>Total</span><span>{total.toFixed(2)} {currencyCode}</span></div>
          </div>

          <Button type="submit" className="mt-4 w-full" disabled={pending} aria-disabled={pending}>
            {pending ? "Placing order…" : "Place order"}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Final total is confirmed on the order page. {paymentMethod === "online" ? "" : "No payment taken now."}
          </p>
        </aside>
      </form>
    </div>
  );
}
