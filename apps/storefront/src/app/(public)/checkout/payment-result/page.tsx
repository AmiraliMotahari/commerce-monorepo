import { Button } from "@shop/ui/components/button";
import { CheckCircle2Icon, ClockIcon, XCircleIcon } from "lucide-react";
import Link from "next/link";

export const metadata = { title: 'Payment result', description: 'Payment status.', robots: { index: false, follow: false } };


type Status = "success" | "failed" | "pending";

const view = {
  success: {
    icon: CheckCircle2Icon,
    title: "Payment successful",
    body: "Your payment was completed. We've received your order.",
    className: "text-green-600",
  },
  failed: {
    icon: XCircleIcon,
    title: "Payment not completed",
    body: "Your payment was not completed and no charge was made. You can retry or use another method.",
    className: "text-destructive",
  },
  pending: {
    icon: ClockIcon,
    title: "Payment pending",
    body: "Your payment is being verified or needs additional action. We'll confirm once it clears — don't pay again.",
    className: "text-amber-600",
  },
} satisfies Record<Status, { icon: typeof ClockIcon; title: string; body: string; className: string }>;

export default async function PaymentResultPage(props: {
  searchParams?: Promise<{ status?: string; order?: string; reference?: string; amount?: string; currency?: string }>;
}) {
  const searchParams = await props.searchParams;
  const raw = searchParams?.status ?? "pending";
  const status: Status = raw === "success" || raw === "failed" ? raw : "pending";
  const { icon: Icon, title, body, className } = view[status];
  const orderId = searchParams?.order;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <Icon className={`mx-auto h-12 w-12 ${className}`} />
      <h1 className="mt-4 text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-muted-foreground">{body}</p>

      {orderId ? <p className="mt-4 text-sm">Order reference: <span className="font-semibold">{orderId}</span></p> : null}
      {status === "success" && searchParams?.reference ? <p className="text-sm text-muted-foreground">Payment reference: {searchParams.reference}</p> : null}
      {status === "success" && searchParams?.amount ? (
        <p className="text-sm text-muted-foreground">
          Amount paid: {searchParams.amount}{searchParams.currency ? ` ${searchParams.currency}` : ""}
        </p>
      ) : null}

      {status === "pending" ? (
        <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">
          If your provider needs additional action (e.g. authentication), follow its instructions. Otherwise check order details shortly.
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {status === "success" && orderId ? (
          <Button asChild><Link href={`/checkout/success?order=${orderId}`}>View order details</Link></Button>
        ) : null}
        {status === "failed" ? (
          <Button asChild><Link href="/checkout">Try again</Link></Button>
        ) : null}
        <Button asChild variant="outline"><Link href="/cart">Return to cart</Link></Button>
        <Button asChild variant="ghost"><Link href="/support">Contact support</Link></Button>
      </div>
    </div>
  );
}
