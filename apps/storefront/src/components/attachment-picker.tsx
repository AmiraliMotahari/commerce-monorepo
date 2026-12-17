"use client";

import { MAX_ATTACHMENT_BYTES, ALLOWED_ATTACHMENT_TYPES } from "@/lib/constants";
import { Button } from "@shop/ui/components/button";
import { XIcon } from "lucide-react";
import { useRef, useState } from "react";

type Picked = { file: File; url?: string; error?: string };

export function validateAttachment(file: File): string | null {
  if (file.size > MAX_ATTACHMENT_BYTES) return `${file.name}: exceeds 5 MB.`;
  if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) return `${file.name}: type not allowed (images or PDF).`;
  return null;
}

export function AttachmentPicker({ name = "attachments" }: { name?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked[]>([]);
  const errors = picked.filter((p) => p.error);

  const sync = (items: Picked[]) => {
    setPicked(items);
    // keep only valid files in the submitted input
    const dt = new DataTransfer();
    items.filter((p) => !p.error).forEach((p) => dt.items.add(p.file));
    if (inputRef.current) inputRef.current.files = dt.files;
  };

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={inputRef}
        type="file"
        name={name}
        multiple
        accept={ALLOWED_ATTACHMENT_TYPES.join(",")}
        className="text-sm"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          sync(
            files.map((file) => ({
              file,
              url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
              error: validateAttachment(file) ?? undefined,
            })),
          );
        }}
      />
      <p className="text-xs text-muted-foreground">Images (PNG/JPEG/WebP/GIF) or PDF, up to 5 MB each. Files aren&apos;t permanently stored in this demo.</p>

      {picked.length ? (
        <ul className="space-y-2">
          {picked.map((p, i) => (
            <li key={i} className="flex items-center gap-3 rounded-md border p-2 text-sm">
              {p.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.url} alt="" className="h-10 w-10 rounded object-cover" />
              ) : (
                <span className="grid h-10 w-10 place-items-center rounded bg-muted text-xs">PDF</span>
              )}
              <span className="flex-1 truncate">{p.file.name}</span>
              <span className="text-xs text-muted-foreground">{(p.file.size / 1024).toFixed(0)} KB</span>
              <Button type="button" variant="ghost" size="sm" aria-label={`Remove ${p.file.name}`} onClick={() => sync(picked.filter((_, j) => j !== i))}>
                <XIcon className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      {errors.length ? (
        <ul role="alert" className="text-xs text-destructive">
          {errors.map((e, i) => <li key={i}>{e.error}</li>)}
        </ul>
      ) : null}
    </div>
  );
}
