
export const metadata = { title: 'Return requested', description: 'Your return request was submitted.' };
import { Button } from "@shop/ui/components/button";
import { verifyReturnAccess } from "@/lib/store";
import { CheckCircle2Icon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ReturnConfirmationPage(props: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ request?: string; token?: string }>;
}) {
  const { id } = await props.params;
  const searchParams = await props.searchParams;
  const token = searchParams?.token ?? "";
  const ret = searchParams?.request ? await verifyReturnAccess(searchParams.request, token) : undefined;

  if (!ret || ret.orderId !== id) return notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="flex items-center gap-3">
        <CheckCircle2Icon className="h-8 w-8 text-green-600" />
        <h1 className="text-3xl font-bold">Return request submitted</h1>
      </div>
      <p className="mt-3 text-muted-foreground">
        Your request has been received. <span className="font-medium">This does not automatically approve your return</span> —
        the merchant will review it.
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border p-4 text-sm">
        <div><dt className="text-muted-foreground">Return reference</dt><dd className="font-semibold">{ret.id}</dd></div>
        <div><dt className="text-muted-foreground">Original order</dt><dd className="font-semibold">{ret.orderId}</dd></div>
        <div><dt className="text-muted-foreground">Current status</dt><dd className="capitalize">{ret.status}</dd></div>
        <div><dt className="text-muted-foreground">Submitted</dt><dd>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(ret.createdAt))}</dd></div>
      </dl>

      <h2 className="mt-6 text-lg font-semibold">Selected items</h2>
      <ul className="mt-2 divide-y rounded-lg border text-sm">
        {ret.items.map((item, i) => (
          <li key={i} className="flex justify-between p-3">
            <span>{item.title}</span>
            <span>Qty {item.quantity}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-lg border bg-muted p-4 text-sm">
        <h2 className="font-semibold">What happens next</h2>
        <p className="mt-1 text-muted-foreground">
          The merchant reviews your request and responds via your order contact email. Track status with your return reference.
          Refunds are processed manually; we won&apos;t claim your refund before it&apos;s confirmed.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild><Link href={`/returns/${ret.id}?token=${ret.accessToken}`}>Track return status</Link></Button>
        <Button asChild variant="outline"><Link href="/support">Contact support</Link></Button>
      </div>
    </div>
  );
}
