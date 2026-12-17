"use client";

import { AttachmentPicker } from "@/components/attachment-picker";
import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";
import { Textarea } from "@shop/ui/components/textarea";
import { TICKET_CATEGORIES } from "@/lib/constants";
import Link from "next/link";
import { useActionState } from "react";
import { submitTicket } from "./actions";

const ERRORS: Record<string, string> = {
  name: "Please enter your name.",
  email: "Please enter a valid email address.",
  subject: "Please enter a subject.",
  message: "Please enter a message.",
  category: "Please choose a category.",
};

export default function SubmitTicketPage() {
  const [state, formAction, pending] = useActionState(submitTicket, null);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold">Submit a support ticket</h1>
      <p className="mt-2 text-sm text-muted-foreground">No account required. We&apos;ll reply by email.</p>

      {state?.error ? (
        <p role="alert" className="mt-4 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          {ERRORS[state.error] ?? "Something went wrong. Please try again."}
        </p>
      ) : null}

      <form action={formAction} className="mt-6 space-y-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Your name <span aria-hidden="true">*</span></Label>
          <Input id="name" name="name" required autoComplete="name" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email <span aria-hidden="true">*</span></Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="orderReference">Order reference (optional)</Label>
          <Input id="orderReference" name="orderReference" placeholder="ORD-1001" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="subject">Subject <span aria-hidden="true">*</span></Label>
          <Input id="subject" name="subject" required />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="category">Category <span aria-hidden="true">*</span></Label>
          <select id="category" name="category" required defaultValue="" className="w-full rounded-md border bg-background px-3 py-2 text-sm">
            <option value="" disabled>Select a category…</option>
            {TICKET_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="message">Message <span aria-hidden="true">*</span></Label>
          <Textarea id="message" name="message" required rows={6} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Attachments (optional)</Label>
          <AttachmentPicker />
        </div>

        <p className="text-xs text-muted-foreground">
          See our <Link href="/privacy" className="underline">Privacy Policy</Link>. We only use your details to respond to your request.
        </p>

        <Button type="submit" disabled={pending} aria-disabled={pending}>
          {pending ? "Submitting…" : "Submit ticket"}
        </Button>
        <p className="text-sm text-muted-foreground">
          <span aria-hidden="true">*</span> Required fields
        </p>
      </form>
    </div>
  );
}
