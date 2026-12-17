import FaqClient from "@/components/faq";
import { Button } from "@shop/ui/components/button";
import Link from "next/link";

export const metadata = { title: "FAQ", description: "Frequently asked questions." };

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <nav aria-label="breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <ol className="flex gap-2"><li><Link href="/" className="underline">Home</Link></li><li>/</li><li aria-current="page">FAQ</li></ol>
      </nav>

      <h1 className="text-4xl font-bold tracking-tight">Frequently asked questions</h1>
      <p className="mt-3 text-muted-foreground">Find answers about orders, payments, shipping, returns, products, and more.</p>

      <div className="mt-8"><FaqClient /></div>

      <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-6">
        <div><h2 className="text-lg font-semibold">Still need help?</h2><p className="text-sm text-muted-foreground">Our support team is happy to help.</p></div>
        <Button asChild><Link href="/support">Contact support</Link></Button>
      </section>

      <p className="mt-6 text-sm text-muted-foreground">
        Related policies: <Link href="/privacy" className="underline">Privacy</Link>,{" "}
        <Link href="/terms" className="underline">Terms</Link>.
      </p>
    </div>
  );
}
