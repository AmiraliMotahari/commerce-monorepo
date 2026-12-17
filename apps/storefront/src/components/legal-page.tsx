import { Button } from "@shop/ui/components/button";
import Link from "next/link";

export type LegalSection = { id: string; title: string; content: React.ReactNode };

const RELATED = [
  { href: "/terms", label: "Terms and Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/returns-policy", label: "Returns and Refund Policy" },
  { href: "/cancellation-policy", label: "Cancellation / Withdrawal" },
  { href: "/legal", label: "Business Information" },
];

export function LegalPage({
  title,
  intro,
  effectiveDate,
  updatedDate,
  sections,
  relatedExtra,
  children,
}: {
  title: string;
  intro?: string;
  effectiveDate?: string;
  updatedDate?: string;
  sections: LegalSection[];
  relatedExtra?: { href: string; label: string }[];
  children?: React.ReactNode;
}) {
  const showToc = sections.length > 3;

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <nav aria-label="breadcrumb" className="mb-6 text-sm text-muted-foreground print:hidden">
        <ol className="flex gap-2"><li><Link href="/" className="underline">Home</Link></li><li>/</li><li aria-current="page">{title}</li></ol>
      </nav>

      <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
      {intro ? <p className="mt-3 text-muted-foreground">{intro}</p> : null}

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        {effectiveDate ? <span>Effective date: {effectiveDate}</span> : null}
        {updatedDate ? <span>Last updated: {updatedDate}</span> : null}
      </div>

      {showToc ? (
        <nav aria-label="Table of contents" className="mt-6 rounded-lg border p-4 print:hidden">
          <h2 className="mb-2 text-sm font-semibold">On this page</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            {sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="underline-offset-4 hover:underline">{s.title}</a></li>)}
          </ol>
        </nav>
      ) : null}

      <div className="prose mt-8 max-w-none space-y-8 dark:prose-invert">
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-20">
            <h2 id={`${s.id}-h`} className="text-xl font-semibold">{s.title}</h2>
            <div className="mt-2 text-muted-foreground">{s.content}</div>
          </section>
        ))}
        {children}
      </div>

      <hr className="my-8 print:hidden" />
      <h2 className="sr-only print:not-sr-only">Related policies</h2>
      <ul className="flex flex-wrap gap-3 text-sm print:hidden">
        {[...RELATED, ...(relatedExtra ?? [])].map((r) => (
          <li key={r.href}><Link href={r.href} className="underline">{r.label}</Link></li>
        ))}
      </ul>

      <div className="mt-8 print:hidden">
        <Button asChild variant="outline"><Link href="/support">Contact support</Link></Button>
      </div>
    </article>
  );
}
