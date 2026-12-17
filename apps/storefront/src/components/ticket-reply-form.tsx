"use client";

import { AttachmentPicker } from "@/components/attachment-picker";
import { Button } from "@shop/ui/components/button";
import { Label } from "@shop/ui/components/label";
import { Textarea } from "@shop/ui/components/textarea";
import { useActionState, useState } from "react";
import { addReply } from "@/app/(public)/support/ticket/[ref]/actions";

const ERRORS: Record<string, string> = {
  message: "Please enter a message.",
  inaccessible: "This ticket can't be accessed.",
  closed: "This ticket is closed.",
};

export function ReplyForm({ id, token }: { id: string; token: string }) {
  const [state, formAction, pending] = useActionState(addReply, null);
  const [submitted, setSubmitted] = useState(false);

  return (
    <form
      action={async (formData) => {
        setSubmitted(false);
        await formAction(formData);
        setSubmitted(true);
      }}
      className="mt-6 space-y-3 rounded-lg border p-4"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="token" value={token} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="reply">Your reply</Label>
        <Textarea id="reply" name="message" required rows={4} />
      </div>
      <AttachmentPicker name="attachments" />
      {state?.error ? <p role="alert" className="text-sm text-destructive">{ERRORS[state.error] ?? "Failed to send. Try again."}</p> : null}
      {submitted && !state?.error ? <p role="status" className="text-sm text-green-600">Message sent.</p> : null}
      <Button type="submit" disabled={pending} aria-disabled={pending}>{pending ? "Sending…" : "Send reply"}</Button>
    </form>
  );
}
