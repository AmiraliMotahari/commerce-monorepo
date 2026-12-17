import { Button } from "@shop/ui/components/button";
import { HeadphonesIcon, SearchIcon, Undo2Icon, PackageIcon } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Support", description: "Get help from the store." };

export default function SupportCenterPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Support</h1>
      <p className="mt-3 text-muted-foreground">
        Need a hand? We&apos;re here to help. Submit a request and our team will reply by email — no account needed.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <h2 className="font-semibold">Contact</h2>
          <p className="mt-1 text-sm text-muted-foreground">Email: support@example.com</p>
          <p className="text-sm text-muted-foreground">We aim to respond within 1–2 business days.</p>
        </div>
        <div className="rounded-lg border p-4">
          <h2 className="font-semibold">Support hours</h2>
          <p className="mt-1 text-sm text-muted-foreground">Mon–Fri, 9:00–17:00. Replies are sent by email.</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/support/submit"><HeadphonesIcon className="h-4 w-4" /> Submit a support ticket</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/support/ticket-lookup">Find an existing ticket</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href="/faq" className="rounded-lg border p-4 hover:border-primary">
          <h2 className="font-semibold">FAQ</h2>
          <p className="mt-1 text-sm text-muted-foreground">Common questions about orders, payments, shipping, returns.</p>
        </Link>
        <Link href="/order-lookup" className="rounded-lg border p-4 hover:border-primary">
          <h2 className="flex items-center gap-2 font-semibold"><SearchIcon className="h-4 w-4" /> Order tracking</h2>
          <p className="mt-1 text-sm text-muted-foreground">Find your order securely.</p>
        </Link>
        <Link href="/order-lookup" className="rounded-lg border p-4 hover:border-primary">
          <h2 className="flex items-center gap-2 font-semibold"><Undo2Icon className="h-4 w-4" /> Returns</h2>
          <p className="mt-1 text-sm text-muted-foreground">Request a return from your order.</p>
        </Link>
        <Link href="/privacy" className="rounded-lg border p-4 hover:border-primary">
          <h2 className="flex items-center gap-2 font-semibold"><PackageIcon className="h-4 w-4" /> Store policies</h2>
          <p className="mt-1 text-sm text-muted-foreground">Privacy, terms, shipping, returns.</p>
        </Link>
      </div>
    </div>
  );
}
