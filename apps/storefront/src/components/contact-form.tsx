"use client";

import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";
import { Textarea } from "@shop/ui/components/textarea";
import Link from "next/link";
import { useActionState } from "react";
import { submitContact } from "@/app/(public)/contact/actions";

const ERRORS: Record<string, string> = {
  name: "Please enter your name.",
  email: "Please enter a valid email address.",
  subject: "Please enter a subject.",
  message: "Please enter a message.",
};

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, null);

  if (state?.ok) {
    return (
      <div role="status" className="rounded-lg border border-green-600 bg-green-50 p-4 text-sm text-green-800 dark:bg-green-950 dark:text-green-200">
        Thanks! Your message was submitted. We&apos;ll respond by email. (No email is sent in this demo.)
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state?.error ? <p role="alert" className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">{ERRORS[state.error] ?? "Something went wrong. Try again."}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5"><Label htmlFor="name">Name <span aria-hidden="true">*</span></Label><Input id="name" name="name" required autoComplete="name" /></div>
        <div className="flex flex-col gap-1.5"><Label htmlFor="email">Email <span aria-hidden="true">*</span></Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
      </div>
      <div className="flex flex-col gap-1.5"><Label htmlFor="subject">Subject <span aria-hidden="true">*</span></Label><Input id="subject" name="subject" required /></div>
      <div className="flex flex-col gap-1.5"><Label htmlFor="message">Message <span aria-hidden="true">*</span></Label><Textarea id="message" name="message" required rows={6} /></div>
      <p className="text-xs text-muted-foreground">See our <Link href="/privacy" className="underline">Privacy Policy</Link>. We only use your details to respond.</p>
      <Button type="submit" disabled={pending} aria-disabled={pending}>{pending ? "Sending…" : "Send message"}</Button>
      <p className="text-sm text-muted-foreground"><span aria-hidden="true">*</span> Required fields</p>
    </form>
  );
}
