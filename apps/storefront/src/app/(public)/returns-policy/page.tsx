import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Returns and Refund Policy", description: "Return eligibility, procedure, refunds." };

export default function ReturnsPolicyPage() {
  return (
    <LegalPage
      title="Returns and Refund Policy"
      intro="Representative placeholder policy. The merchant controls return terms; not legal copy."
      effectiveDate="[effective date]"
      updatedDate="[last updated date]"
      sections={[
        { id: "eligibility", title: "Return eligibility", content: <p>Eligibility, condition, and reasons are merchant-set. Some items may be non-returnable (e.g. hygiene, custom, damaged-by-customer) where stated.</p> },
        { id: "time-limit", title: "Return time limit", content: <p>Returns must be requested within the merchant&apos;s stated window from delivery. No universal period is assumed.</p> },
        { id: "conditions", title: "Conditions", content: <p>Items must be returned in original condition, with packaging/accessories, unless otherwise stated.</p> },
        { id: "procedure", title: "Return procedure", content: <p>Request a return from your order, receive merchant instructions, ship back, and track status. Submitting a request doesn&apos;t auto-approve it.</p> },
        { id: "refunds", title: "Refunds", content: <p>Refund amount/method is merchant-set. Refund status is shown separately from return status.</p> },
        { id: "refund-timing", title: "Refund processing", content: <p>Refunds are processed manually per policy; no automatic refund is promised. Timing depends on the merchant/payment method.</p> },
        { id: "non-returnable", title: "Non-returnable products", content: <p>Where applicable, certain products are excluded; see merchant list.</p> },
        { id: "support", title: "Contact", content: <p>Return questions: <Link href="/support" className="underline">Contact support</Link>.</p> },
      ]}
    />
  );
}
