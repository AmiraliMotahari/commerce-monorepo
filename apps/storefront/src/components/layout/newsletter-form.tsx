"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";

export function NewsletterForm() {
  const [email, setEmail] = useState("");

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-2 sm:flex-row"
      onSubmit={(event) => {
        event.preventDefault();
        // shortcut: signup is UI-only, wire to your email provider before launch
        toast.success("Thanks for subscribing!");
        setEmail("");
      }}
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <Input
        id="newsletter-email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Button type="submit" className="w-full sm:w-auto">
        Subscribe
      </Button>
    </form>
  );
}
