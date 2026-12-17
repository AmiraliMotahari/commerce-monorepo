import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Cancellation / Withdrawal Policy", description: "Cancellation and withdrawal information." };

// optional page; merchant can disable per configuration
export default function CancellationPolicyPage() {
  return (
    <LegalPage
      title="Cancellation / Withdrawal Policy"
      intro="Representative placeholder. Applicability depends on merchant configuration and jurisdiction; no universal period or legal requirement is assumed. Not legal copy."
      effectiveDate="[effective date]"
      updatedDate="[last updated date]"
      sections={[
        { id: "applicability", title: "Applicability", content: <p>Cancellation/withdrawal terms depend on order status, jurisdiction, and merchant configuration. This page may not apply to every store.</p> },
        { id: "cancellation", title: "Order cancellation", content: <p>Request cancellation per merchant policy; availability depends on processing/fulfillment status.</p> },
        { id: "withdrawal", title: "Withdrawal", content: <p>Where applicable, withdrawal procedures and time limits are merchant-set; no universal withdrawal period is assumed.</p> },
        { id: "time-limits", title: "Time limits", content: <p>Any deadlines are stated by the merchant; none are universal.</p> },
        { id: "refunds", title: "Refund explanation", content: <p>Refunds for cancelled/withdrawn orders follow the <Link href="/returns-policy" className="underline">Returns and Refund Policy</Link>; processed manually.</p> },
        { id: "exceptions", title: "Exceptions", content: <p>Certain items or situations may be excluded.</p> },
        { id: "contact", title: "Contact", content: <p>Questions: <Link href="/support" className="underline">Contact support</Link>. See also <Link href="/returns-policy" className="underline">Returns</Link>.</p> },
      ]}
    />
  );
}
