import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Privacy Policy", description: "How we collect, use, and share data." };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="Representative placeholder policy. The merchant publishes their own policy; not legal copy."
      effectiveDate="[effective date]"
      updatedDate="[last updated date]"
      sections={[
        { id: "info-collected", title: "Information collected", content: <p>We collect information you provide (contact, shipping, billing, order, support) and technical data needed to operate the store.</p> },
        { id: "usage", title: "How we use information", content: <p>To process orders, provide support, improve the store, and (with separate consent) send marketing. Transactional messages are separate from marketing.</p> },
        { id: "sharing", title: "Sharing", content: <p>We share data with service providers (payment, shipping, hosting) as needed; not for unrelated marketing. See the merchant&apos;s full policy.</p> },
        { id: "retention", title: "Retention", content: <p>Information is retained as needed for legal and operational purposes, then deleted or anonymized.</p> },
        { id: "rights", title: "Your rights", content: <p>Depending on your location, you may access, correct, delete, or export your data, restrict or object to processing, or withdraw consent. Contact us to exercise rights.</p> },
        { id: "cookies", title: "Cookies", content: <p>Cookies are used for essential operation; optional analytics/marketing require consent where required.</p> },
        { id: "security", title: "Security", content: <p>We use measures to protect data; no method is 100% secure. Order access uses secure tokens, not public order numbers.</p> },
        { id: "contact", title: "Contact", content: <p>For privacy questions, contact the merchant via <Link href="/contact" className="underline">Contact</Link>.</p> },
      ]}
    />
  );
}
