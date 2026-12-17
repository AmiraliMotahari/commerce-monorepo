import ContactForm from "@/components/contact-form";
import { Button } from "@shop/ui/components/button";
import { MailIcon, MapPinIcon, PhoneIcon, ClockIcon } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Contact", description: "Get in touch." };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <nav aria-label="breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <ol className="flex gap-2"><li><Link href="/" className="underline">Home</Link></li><li>/</li><li aria-current="page">Contact</li></ol>
      </nav>

      <h1 className="text-4xl font-bold tracking-tight">Contact us</h1>
      <p className="mt-3 text-muted-foreground">Questions? Send us a message or use the support center.</p>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_300px]">
        <div>
          <ContactForm />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="outline"><Link href="/support">Submit a support ticket</Link></Button>
            <Button asChild variant="ghost"><Link href="/faq">Browse FAQs</Link></Button>
          </div>
        </div>

        <aside className="space-y-4 text-sm">
          <div className="rounded-lg border p-4">
            <h2 className="flex items-center gap-2 font-semibold"><MailIcon className="h-4 w-4" /> Email</h2>
            <p className="mt-1 text-muted-foreground"><a href="mailto:support@example.com" className="underline">support@example.com</a></p>
          </div>
          <div className="rounded-lg border p-4">
            <h2 className="flex items-center gap-2 font-semibold"><PhoneIcon className="h-4 w-4" /> Phone</h2>
            <p className="mt-1 text-muted-foreground">+1 (555) 123-4567</p>
          </div>
          <div className="rounded-lg border p-4">
            <h2 className="flex items-center gap-2 font-semibold"><MapPinIcon className="h-4 w-4" /> Address</h2>
            <address className="not-italic text-muted-foreground">123 Market Street, Springfield</address>
          </div>
          <div className="rounded-lg border p-4">
            <h2 className="flex items-center gap-2 font-semibold"><ClockIcon className="h-4 w-4" /> Hours</h2>
            <p className="mt-1 text-muted-foreground">Mon–Fri, 9:00–17:00</p>
          </div>
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold">Follow us</h2>
            <p className="mt-1 text-muted-foreground">Social links appear here when configured.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
