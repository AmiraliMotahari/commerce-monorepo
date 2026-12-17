"use client";

import { useCart } from "@/components/cart/cart-context";
import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";
import { useState } from "react";

export function CouponCode() {
  const { coupon, applyCoupon, removeCoupon } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-md border p-3 text-sm">
        <span>
          Coupon <span className="font-semibold">{coupon.code}</span> applied (-{coupon.percentOff}%)
        </span>
        <Button type="button" variant="ghost" size="sm" onClick={removeCoupon}>
          Remove
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Input
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setError(null);
          }}
          placeholder="Coupon code"
          aria-label="Coupon code"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "coupon-error" : undefined}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const result = applyCoupon(code);
            if (result === "applied") {
              setCode("");
              setError(null);
            } else if (result === "expired") {
              setError("This coupon has expired.");
            } else {
              setError("Invalid coupon code.");
            }
          }}
        >
          Apply
        </Button>
      </div>
      {error ? (
        <p id="coupon-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
