import Link from "next/link";
import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Terms and Conditions", description: "Terms governing use of the store." };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      intro="Representative placeholder terms. The merchant publishes their own terms; this is not legal copy."
      effectiveDate="[effective date]"
      updatedDate="[last updated date]"
      sections={[
        { id: "overview", title: "Overview", content: <p>These terms govern your use of the store and purchases. By using the store you agree to them. Specifics are set by the merchant.</p> },
        { id: "accounts", title: "Accounts and guest checkout", content: <p>No account is required. Guest checkout is supported. You are responsible for providing accurate information.</p> },
        { id: "products", title: "Products and pricing", content: <p>Product descriptions are representative; prices and availability may change. The order summary shows final pricing before you confirm.</p> },
        { id: "orders", title: "Orders", content: <p>An order is confirmed on the order confirmation page. The merchant may cancel or refuse orders per policy.</p> },
        { id: "payment", title: "Payment", content: <p>Payment methods are merchant-configured (online payment, bank transfer, cash on delivery). Totals are shown before you submit.</p> },
        { id: "shipping", title: "Shipping", content: <p>Shipping is per the <Link href="/shipping-policy" className="underline">Shipping Policy</Link>.</p> },
        { id: "returns", title: "Returns and refunds", content: <p>Returns and refunds are per the <Link href="/returns-policy" className="underline">Returns and Refund Policy</Link>.</p> },
        { id: "ip", title: "Intellectual property", content: <p>Store content is owned by the merchant or its licensors. No rights are granted beyond personal use.</p> },
        { id: "liability", title: "Liability", content: <p>To the extent permitted by law, the merchant is not liable for indirect losses. Nothing excludes liability that cannot lawfully be excluded.</p> },
        { id: "changes", title: "Changes", content: <p>The merchant may update these terms; the last-updated date reflects changes.</p> },
      ]}
    />
  );
}
