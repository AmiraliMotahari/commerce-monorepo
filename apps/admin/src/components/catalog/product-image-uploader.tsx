"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlusIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@shop/ui/components/alert";
import { Button } from "@shop/ui/components/button";
import { Input } from "@shop/ui/components/input";
import { Label } from "@shop/ui/components/label";

export function ProductImageUploader({ productId }: { productId: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.namedItem("image");
    const file = input instanceof HTMLInputElement ? input.files?.[0] : null;

    if (!file) {
      setError("Choose an image file to upload.");
      return;
    }

    if (file.size > 1_500_000) {
      setError("Images must be 1.5 MB or smaller.");
      return;
    }

    setPending(true);
    setError(null);

    try {
      const body = new FormData();
      body.set("image", file);
      const response = await fetch(
        `/api/admin/products/${encodeURIComponent(productId)}/images`,
        { method: "POST", body },
      );

      if (response.status === 401) {
        router.replace("/login?expired=1");
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setError(payload?.message || "The image could not be uploaded.");
        return;
      }

      formRef.current?.reset();
      toast.success("Image uploaded.");
      router.refresh();
    } catch {
      setError("The image could not be uploaded. Check your connection.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor={`image-upload-${productId}`}>Add product image</Label>
        <Input
          id={`image-upload-${productId}`}
          name="image"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="h-auto py-1.5 file:mr-2 md:text-sm"
          disabled={pending}
        />
        <p className="text-xs text-muted-foreground">
          PNG, JPEG, WebP, or GIF up to 1.5 MB. Uploads are stored immediately.
        </p>
      </div>

      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? (
          <Loader2Icon className="animate-spin" />
        ) : (
          <ImagePlusIcon />
        )}
        {pending ? "Uploading…" : "Upload image"}
      </Button>
    </form>
  );
}
