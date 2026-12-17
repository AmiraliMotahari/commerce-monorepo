import Prose from "@/components/prose";
import { Button } from "@shop/ui/components/button";
import { getPage } from "@/lib/store";
import Image from "next/image";
import Link from "next/link";

export const metadata = { title: "About", description: "Learn about our store." };

export default async function AboutPage() {
  const page = await getPage("about");

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <nav aria-label="breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <ol className="flex gap-2"><li><Link href="/" className="underline">Home</Link></li><li>/</li><li aria-current="page">About</li></ol>
      </nav>

      <h1 className="text-4xl font-bold tracking-tight">About us</h1>

      <div className="mt-8 grid items-center gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold">Our story</h2>
          <p className="mt-3 text-muted-foreground">
            We&apos;re a small team building a simple, trustworthy shop for everyday essentials. Every product is chosen
            with care, honestly priced, and backed by real support.
          </p>
          {page ? <Prose className="mt-4" html={page.body} /> : null}
        </div>
        <div className="relative aspect-4/3 overflow-hidden rounded-lg border bg-muted">
          <Image
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&auto=format&q=80"
            alt="Our store"
            fill
            className="object-cover"
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Our mission</h2>
        <p className="mt-3 text-muted-foreground">
          Make quality products accessible without noise. Fair prices, clear information, and service that treats you like
          a person, not a number.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          <li className="rounded-lg border p-4"><span className="font-semibold">Quality</span><p className="mt-1 text-sm text-muted-foreground">Durable, honestly made.</p></li>
          <li className="rounded-lg border p-4"><span className="font-semibold">Simplicity</span><p className="mt-1 text-sm text-muted-foreground">No clutter, no tricks.</p></li>
          <li className="rounded-lg border p-4"><span className="font-semibold">Service</span><p className="mt-1 text-sm text-muted-foreground">Real help when you need it.</p></li>
        </ul>
      </section>

      <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-6">
        <div>
          <h2 className="text-lg font-semibold">Want to get in touch?</h2>
          <p className="text-sm text-muted-foreground">We&apos;d love to hear from you.</p>
        </div>
        <Button asChild><Link href="/contact">Contact us</Link></Button>
      </section>

      <section className="mt-8 flex flex-wrap gap-3 text-sm">
        <span className="text-muted-foreground">Explore:</span>
        <Link href="/search/apparel" className="underline">Apparel</Link>
        <Link href="/search/home" className="underline">Home</Link>
        <Link href="/search" className="underline">All products</Link>
      </section>
    </div>
  );
}
