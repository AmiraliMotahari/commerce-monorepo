import Link from "next/link";

import { NewsletterForm } from "@/components/layout/newsletter-form";
import LogoSquare from "@/components/logo-square";
import { Separator } from "@shop/ui/components/separator";
import { getCollections, getPages } from "@/lib/store";

const { COMPANY_NAME, SITE_NAME } = process.env;

const currentYear = new Date().getFullYear();
const siteName = SITE_NAME || COMPANY_NAME || "Shoppier";

export default async function Footer() {
  const [collections, pages] = await Promise.all([
    getCollections(),
    getPages(),
  ]);

  return (
    <footer className="border-t bg-background text-sm">
      <div className="mx-auto w-full max-w-7xl px-6 py-12 md:px-4 min-[1320px]:px-0">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <Link href="/" className="flex w-fit items-center gap-2">
              <LogoSquare size="sm" />
              <span className="text-sm font-medium uppercase tracking-wide">
                {siteName}
              </span>
            </Link>
            <p className="max-w-sm text-muted-foreground">
              Everyday essentials for the way you live. Thoughtfully made, built
              to last.
            </p>
            <div className="flex flex-col gap-2">
              <h2 className="font-medium">Newsletter</h2>
              <p className="text-muted-foreground">
                New arrivals and offers, straight to your inbox.
              </p>
              <NewsletterForm />
              <p className="text-xs text-muted-foreground">
                By subscribing you agree to our{" "}
                <Link
                  href="/privacy"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>

          <nav aria-label="Shop">
            <h2 className="mb-4 font-medium">Shop</h2>
            <ul className="flex flex-col gap-3">
              {collections.map((collection) => (
                <li key={collection.handle || "all"}>
                  <Link
                    href={collection.path}
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {collection.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company">
            <h2 className="mb-4 font-medium">Company</h2>
            <ul className="flex flex-col gap-3">
              {pages.map((page) => (
                <li key={page.handle}>
                  <Link
                    href={`/${page.handle}`}
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
        </nav>

          <nav aria-label="Policies">
            <h2 className="mb-4 font-medium">Policies</h2>
            <ul className="flex flex-col gap-3">
              {[
                ["/terms", "Terms and Conditions"],
                ["/privacy", "Privacy Policy"],
                ["/shipping-policy", "Shipping Policy"],
                ["/returns-policy", "Returns and Refunds"],
                ["/cancellation-policy", "Cancellation / Withdrawal"],
                ["/legal", "Business Information"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

      <Separator className="my-8" />

        <div className="flex flex-col gap-2 text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>
            &copy; {currentYear} {siteName}. All rights reserved.
          </p>
          <p>
            Built with{" "}
            <Link
              href="https://nextjs.org"
              className="text-foreground underline-offset-4 hover:underline"
            >
              Next.js
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
