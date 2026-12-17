
export const metadata = { title: 'Return status', description: 'Track your return request.' };
import { Button } from "@shop/ui/components/button";
import { verifyReturnAccess } from "@/lib/store";
import type { ReturnStatus } from "@/lib/store/types";
import Link from "next/link";
import { notFound } from "next/navigation";

const STATUS_LABELS: Record<ReturnStatus, string> = {
  requested: "Requested",
  approved: "Approved",
  rejected: "Rejected",
  received: "Received",
  closed: "Closed",
};

const humanize = (s: string) => s.replace(/_/g, " ");

export default async function ReturnStatusPage(props: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ token?: string }>;
}) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const ret = await verifyReturnAccess(id, searchParams?.token);

  if (!ret) return notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold">Return request {ret.id}</h1>

      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border p-4 text-sm">
        <div><dt className="text-muted-foreground">Return reference</dt><dd className="font-semibold">{ret.id}</dd></div>
        <div><dt className="text-muted-foreground">Original order</dt><dd><Link href={`/orders/${ret.orderId}?token=${ret.accessToken}`} className="underline">{ret.orderId}</Link></dd></div>
        <div><dt className="text-muted-foreground">Return status</dt><dd className="font-semibold">{STATUS_LABELS[ret.status]}</dd></div>
        <div><dt className="text-muted-foreground">Refund status</dt><dd className="font-semibold capitalize">{humanize(ret.refundStatus)}</dd></div>
        <div className="col-span-2"><dt className="text-muted-foreground">Submitted</dt><dd>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(ret.createdAt))}</dd></div>
      </dl>

      <h2 className="mt-8 text-lg font-semibold">Selected items</h2>
      <ul className="mt-2 divide-y rounded-lg border text-sm">
        {ret.items.map((item, i) => (
          <li key={i} className="flex justify-between p-3">
            <span>{item.title} {item.variantTitle && item.variantTitle !== "Default Title" ? `(${item.variantTitle})` : ""}</span>
            <span>Qty {item.quantity}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 text-lg font-semibold">Your reason</h2>
      <p className="mt-1 text-sm text-muted-foreground">{ret.reason}{ret.description ? ` — ${ret.description}` : ""}</p>

      {ret.merchantResponse ? (
        <>
          <h2 className="mt-6 text-lg font-semibold">Merchant response</h2>
          <p className="mt-1 text-sm text-muted-foreground">{ret.merchantResponse}</p>
        </>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">No merchant response yet.</p>
      )}

      {ret.instructions ? (
        <>
          <h2 className="mt-6 text-lg font-semibold">Additional instructions</h2>
          <p className="mt-1 text-sm text-muted-foreground">{ret.instructions}</p>
        </>
      ) : null}

      <h2 className="mt-6 text-lg font-semibold">Timeline</h2>
      <ol className="mt-3 space-y-3 border-l pl-4 text-sm">
        {ret.events.map((event, i) => (
          <li key={i}>
            <p className="font-medium">{event.label}</p>
            <p className="text-xs text-muted-foreground">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(event.at))}</p>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-xs text-muted-foreground">
        Refunds are processed manually; refund status is shown separately from return status. No automated refund is promised.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild variant="outline"><Link href="/support">Contact support</Link></Button>
        <Button asChild variant="ghost"><Link href="/">Return to store</Link></Button>
      </div>
    </div>
  );
}
