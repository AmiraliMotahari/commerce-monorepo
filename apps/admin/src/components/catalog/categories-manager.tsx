"use client";

import { useActionState, useState } from "react";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shop/ui/components/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@shop/ui/components/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@shop/ui/components/empty";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";

import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/actions/categories";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import {
  firstFieldError,
  initialActionState,
  type ActionState,
} from "@/lib/action-state";
import type { CategoryResponse } from "@/lib/api/contracts";
import { shortId } from "@/lib/format";

function CreateCategoryForm() {
  const [name, setName] = useState("");
  const [state, formAction] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await createCategoryAction(previous, formData);
      if (result.status === "success") {
        setName("");
        toast.success(result.message ?? "Category created.");
      }
      return result;
    },
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <ActionFeedback state={state} />
      <FieldGroup>
        <Field data-invalid={Boolean(firstFieldError(state, "name"))}>
          <FieldLabel htmlFor="new-category-name">Category name</FieldLabel>
          <Input
            id="new-category-name"
            name="name"
            className="h-9 md:text-sm"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Outerwear"
            maxLength={120}
            aria-invalid={Boolean(firstFieldError(state, "name"))}
            required
          />
          <FieldError>{firstFieldError(state, "name")}</FieldError>
        </Field>
      </FieldGroup>
      <SubmitButton className="w-full" pendingText="Creating…">
        <PlusIcon />
        Create category
      </SubmitButton>
    </form>
  );
}

function EditCategoryBody({
  category,
  onDone,
}: {
  category: CategoryResponse;
  onDone: () => void;
}) {
  const [name, setName] = useState(category.name ?? "");
  const [state, formAction] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await updateCategoryAction(previous, formData);
      if (result.status === "success") {
        toast.success(result.message ?? "Category updated.");
        onDone();
      }
      return result;
    },
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="categoryId" value={category.id} />
      <DialogHeader>
        <DialogTitle>Rename category</DialogTitle>
        <DialogDescription>
          Category ID {category.id}
        </DialogDescription>
      </DialogHeader>

      <ActionFeedback state={state} />

      <Field data-invalid={Boolean(firstFieldError(state, "name"))}>
        <FieldLabel htmlFor={`edit-category-${category.id}`}>
          Category name
        </FieldLabel>
        <Input
          id={`edit-category-${category.id}`}
          name="name"
          className="h-9 md:text-sm"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={120}
          aria-invalid={Boolean(firstFieldError(state, "name"))}
          required
        />
        <FieldError>{firstFieldError(state, "name")}</FieldError>
      </Field>

      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
      </DialogFooter>
    </form>
  );
}

function DeleteCategoryBody({
  category,
  onDone,
}: {
  category: CategoryResponse;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await deleteCategoryAction(previous, formData);
      if (result.status === "success") {
        toast.success(result.message ?? "Category deleted.");
        onDone();
      }
      return result;
    },
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="categoryId" value={category.id} />
      <AlertDialogHeader>
        <AlertDialogTitle>
          Delete “{category.name || "Unnamed category"}”?
        </AlertDialogTitle>
        <AlertDialogDescription>
          Products that still use this category can block deletion. This
          action cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>

      <ActionFeedback state={state} />

      <AlertDialogFooter>
        <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
        <SubmitButton variant="destructive" pendingText="Deleting…">
          Delete category
        </SubmitButton>
      </AlertDialogFooter>
    </form>
  );
}

function CategoryRow({ category }: { category: CategoryResponse }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">
          {category.name || "Unnamed category"}
        </p>
        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
          {shortId(category.id, 12)}
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <PencilIcon />
              Rename
            </Button>
          </DialogTrigger>
          <DialogContent>
            <EditCategoryBody
              category={category}
              onDone={() => setEditOpen(false)}
            />
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Delete category">
              <Trash2Icon />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <DeleteCategoryBody
              category={category}
              onDone={() => setDeleteOpen(false)}
            />
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

export function CategoriesManager({
  categories,
}: {
  categories: CategoryResponse[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle>New category</CardTitle>
          <CardDescription>
            Categories group products and anchor their schema versions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateCategoryForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
          <CardDescription>
            {categories.length} categor{categories.length === 1 ? "y" : "ies"}{" "}
            defined
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categories.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <PlusIcon />
                </EmptyMedia>
                <EmptyTitle>No categories yet</EmptyTitle>
                <EmptyDescription>
                  Create your first category to begin building the catalog.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="divide-y divide-border/80">
              {categories.map((category) => (
                <CategoryRow key={category.id} category={category} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
