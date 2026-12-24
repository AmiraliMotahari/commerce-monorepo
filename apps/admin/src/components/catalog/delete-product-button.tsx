"use client";

import { useState } from "react";
import { Trash2Icon } from "lucide-react";
import { useStateAction } from "next-safe-action/hooks";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@shop/ui/components/alert-dialog";
import { Button } from "@shop/ui/components/button";

import { deleteProductAction } from "@/actions/products";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";

export function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const [open, setOpen] = useState(false);
  const { formAction, result, isPending } = useStateAction(
    deleteProductAction,
  );

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2Icon />
          Delete product
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="productId" value={productId} />
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{productName}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the product from the catalog. Existing orders keep
              their recorded line items. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <ActionFeedback result={result} />

          <AlertDialogFooter>
            <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
            <SubmitButton
              variant="destructive"
              pendingText="Deleting…"
              pending={isPending}
            >
              Delete product
            </SubmitButton>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
