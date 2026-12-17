"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@shop/ui/components/accordion";
import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";
import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type Faq = { id: string; category: string; question: string; answer: string };

const FAQS: Faq[] = [
  { id: "o1", category: "Orders", question: "How do I check my order status?", answer: "Use Order lookup with your order reference and email." },
  { id: "o2", category: "Orders", question: "Can I change or cancel my order?", answer: "Contact support; availability depends on order status." },
  { id: "p1", category: "Payments", question: "What payment methods are accepted?", answer: "Online payment, bank transfer, and cash on delivery, depending on the store." },
  { id: "p2", category: "Payments", question: "When am I charged?", answer: "Online payments are charged at checkout; other methods per merchant terms." },
  { id: "s1", category: "Shipping", question: "How long does shipping take?", answer: "See shipping options at checkout and the Shipping policy." },
  { id: "s2", category: "Shipping", question: "Can I track my order?", answer: "A tracking number is shared once shipped, when available." },
  { id: "r1", category: "Returns and refunds", question: "How do returns work?", answer: "Request a return from your order; the merchant reviews it. See the Returns & Refunds policy." },
  { id: "r2", category: "Returns and refunds", question: "When are refunds processed?", answer: "Refunds are processed manually per policy; timing depends on the merchant." },
  { id: "pr1", category: "Products", question: "How do I choose variants?", answer: "Select size, color, or other options on the product page before adding to cart." },
  { id: "g1", category: "General questions", question: "Do I need an account?", answer: "No. Guest checkout and order lookup work without an account." },
];

const CATEGORIES = ["Orders", "Payments", "Shipping", "Returns and refunds", "Products", "General questions"];

export default function FaqClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => {
      if (category && f.category !== category) return false;
      if (!q) return true;
      return (f.question + " " + f.answer + " " + f.category).toLowerCase().includes(q);
    });
  }, [query, category]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Label htmlFor="faq-search" className="sr-only">Search FAQs</Label>
          <Input id="faq-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search FAQs…" className="pl-9" />
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="FAQ categories">
        <Button variant={category === null ? "default" : "outline"} size="sm" onClick={() => setCategory(null)}>All</Button>
        {CATEGORIES.map((c) => (
          <Button key={c} variant={category === c ? "default" : "outline"} size="sm" onClick={() => setCategory(c)}>{c}</Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed p-8 text-center">
          <p className="font-medium">No results</p>
          <p className="mt-1 text-sm text-muted-foreground">No questions match &quot;{query}&quot;. Try a different term or contact support.</p>
          <Button asChild variant="outline" className="mt-4"><Link href="/support">Contact support</Link></Button>
        </div>
      ) : (
        <Accordion type="single" collapsible className="mt-6 w-full">
          {filtered.map((f) => (
            <AccordionItem key={f.id} value={f.id}>
              <AccordionTrigger>{f.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
