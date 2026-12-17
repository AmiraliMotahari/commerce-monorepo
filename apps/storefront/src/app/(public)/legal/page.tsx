import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Business Information / Legal Notice", description: "Legal notice and business information." };

export default function LegalNoticePage() {
  return (
    <LegalPage
      title="Business Information / Legal Notice"
      intro="Representative placeholder. The merchant provides real details; not legal copy. Fields adapt to country requirements; nothing is forced."
      effectiveDate="[effective date]"
      updatedDate="[last updated date]"
      sections={[
        { id: "business-name", title: "Business name", content: <p>[Business name]</p> },
        { id: "registration", title: "Business registration", content: <p>Registration number, if applicable. [not provided]</p> },
        { id: "address", title: "Business address", content: <p>[Address line 1, city, region if applicable, postal code if applicable, country]</p> },
        { id: "contact", title: "Contact", content: <p>Email: [email]. Phone: [if configured]. See <Link href="/contact" className="underline">Contact</Link>.</p> },
        { id: "ids", title: "Registration / tax identifiers", content: <p>Tax ID / VAT / registration identifiers where applicable. [not provided]</p> },
        { id: "responsible", title: "Responsible person", content: <p>Responsible person / representative where required. [not provided]</p> },
        { id: "additional", title: "Additional legal information", content: <p>Additional merchant-provided legal information appears here. No specific country&apos;s legal fields are forced.</p> },
      ]}
    />
  );
}
