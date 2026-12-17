import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Shipping Policy", description: "Shipping destinations, methods, costs, tracking." };

export default function ShippingPolicyPage() {
  return (
    <LegalPage
      title="Shipping Policy"
      intro="Representative placeholder policy. The merchant configures shipping; not legal copy. No particular country or carrier is assumed."
      effectiveDate="[effective date]"
      updatedDate="[last updated date]"
      sections={[
        { id: "destinations", title: "Shipping destinations", content: <p>Shipping destinations are merchant-configured. We don&apos;t assume international shipping or any specific country.</p> },
        { id: "methods", title: "Shipping methods", content: <p>Available methods (name, description, price, estimated delivery) are shown at checkout. Not every method is available everywhere.</p> },
        { id: "costs", title: "Shipping costs", content: <p>Costs are calculated at checkout per method, address, and configuration; free shipping may apply per merchant rules. The total is shown before you pay.</p> },
        { id: "processing", title: "Order processing", content: <p>Orders are processed within the merchant&apos;s stated time. Processing time is separate from delivery time.</p> },
        { id: "tracking", title: "Tracking", content: <p>When a tracking number is available it&apos;s shared. We don&apos;t provide live tracking beyond what the merchant/carrier provides.</p> },
        { id: "exceptions", title: "Delivery exceptions", content: <p>Delivery can be delayed; restrictions or exclusions are merchant-configured. We&apos;ll communicate significant issues.</p> },
        { id: "support", title: "Contact", content: <p>Shipping questions: <Link href="/support" className="underline">Contact support</Link>.</p> },
      ]}
    />
  );
}
