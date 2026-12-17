import { Button } from "@shop/ui/components/button";
import { ReplyForm } from "@/components/ticket-reply-form";
import { verifyTicketAccess } from "@/lib/store";
import { TICKET_CATEGORIES } from "@/lib/constants";
import type { TicketStatus } from "@/lib/store/types";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = { title: 'Support ticket', description: 'Your support conversation.', robots: { index: false, follow: false } };


const STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  waiting_for_customer: "Waiting for customer",
  resolved: "Resolved",
  closed: "Closed",
};

const categoryLabel = (id: string) => TICKET_CATEGORIES.find((c) => c.id === id)?.label ?? id;

export default async function TicketDetailsPage(props: {
  params: Promise<{ ref: string }>;
  searchParams?: Promise<{ token?: string }>;
}) {
  const { ref } = await props.params;
  const searchParams = await props.searchParams;
  const token = searchParams?.token ?? "";
  const ticket = await verifyTicketAccess(ref, token);

  if (!ticket) return notFound();

  const closed = ticket.status === "closed";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-sm text-muted-foreground"><Link href="/support" className="underline">Support</Link> / Ticket</p>
      <h1 className="mt-2 text-3xl font-bold">{ticket.subject}</h1>

      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg border p-4 text-sm">
        <div><dt className="text-muted-foreground">Ticket reference</dt><dd className="font-semibold">{ticket.id}</dd></div>
        <div><dt className="text-muted-foreground">Category</dt><dd>{categoryLabel(ticket.category)}</dd></div>
        <div><dt className="text-muted-foreground">Status</dt><dd className="font-semibold">{STATUS_LABELS[ticket.status]}</dd></div>
        <div><dt className="text-muted-foreground">Created</dt><dd>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(ticket.createdAt))}</dd></div>
      </dl>

      <p className="mt-3 text-xs text-muted-foreground">
        {closed
          ? "This ticket is closed. You can no longer reply. Open a new ticket if you need more help."
          : ticket.status === "waiting_for_customer"
            ? "The merchant is waiting for your reply."
            : "You can reply below. The merchant responds by email."}
      </p>

      <section className="mt-6 space-y-4" aria-label="Conversation">
        {ticket.messages.map((m) => (
          <div key={m.id} className={`rounded-lg border p-3 text-sm ${m.author === "merchant" ? "bg-muted ml-0 mr-8" : "mr-0 ml-8"}`}>
            <div className="mb-1 flex justify-between text-xs text-muted-foreground">
              <span className="font-medium">{m.author === "merchant" ? "Merchant" : "You"}</span>
              <span>{new Intl.DateTimeFormat(undefined, { dateStyle: "short", timeStyle: "short" }).format(new Date(m.at))}</span>
            </div>
            <p className="whitespace-pre-wrap">{m.body}</p>
            {m.attachments?.length ? (
              <ul className="mt-2 text-xs text-muted-foreground">{m.attachments.map((a, i) => <li key={i}>Attachment: {a.name}</li>)}</ul>
            ) : null}
          </div>
        ))}
      </section>

      {closed ? (
        <div className="mt-6 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">This ticket is closed.</div>
      ) : (
        <ReplyForm id={ticket.id} token={token} />
      )}

      <div className="mt-6 text-sm text-muted-foreground">
        Need anything else? <Link href="/support" className="underline">Contact support</Link> · support@example.com
      </div>
      <div className="mt-4"><Button asChild variant="outline"><Link href="/support">Back to support</Link></Button></div>
    </div>
  );
}
