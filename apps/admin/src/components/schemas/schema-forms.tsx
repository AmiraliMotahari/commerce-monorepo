"use client";

import { useActionState, useState } from "react";
import { BookOpenTextIcon } from "lucide-react";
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
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@shop/ui/components/native-select";
import { Textarea } from "@shop/ui/components/textarea";

import {
  createSchemaAction,
  deprecateSchemaAction,
  publishSchemaAction,
} from "@/actions/schemas";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import {
  firstFieldError,
  initialActionState,
  type ActionState,
} from "@/lib/action-state";
import type { CategoryResponse } from "@/lib/api/contracts";

export function SchemaCreateForm({
  categories,
  selectedCategoryId,
}: {
  categories: CategoryResponse[];
  selectedCategoryId?: string;
}) {
  const [state, formAction] = useActionState(
    createSchemaAction,
    initialActionState,
  );
  const [categoryId, setCategoryId] = useState(selectedCategoryId ?? "");
  const [definition, setDefinition] = useState("{}");

  return (
    <form action={formAction} className="space-y-4">
      <ActionFeedback state={state} />

      <FieldGroup className="gap-4">
        <Field
          data-invalid={Boolean(firstFieldError(state, "categoryId"))}
        >
          <FieldLabel htmlFor="schema-create-category">Category</FieldLabel>
          <NativeSelect
            id="schema-create-category"
            name="categoryId"
            className="w-full [&_select]:h-9 [&_select]:md:text-sm"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            aria-invalid={Boolean(firstFieldError(state, "categoryId"))}
            required
          >
            <NativeSelectOption value="">
              Select a category
            </NativeSelectOption>
            {categories.map((category) => (
              <NativeSelectOption key={category.id} value={category.id}>
                {category.name || "Unnamed category"}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <FieldError>{firstFieldError(state, "categoryId")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(firstFieldError(state, "definition"))}>
          <FieldLabel htmlFor="schema-create-definition">
            Definition (JSON object)
          </FieldLabel>
          <Textarea
            id="schema-create-definition"
            name="definition"
            rows={8}
            spellCheck={false}
            className="min-h-40 font-mono text-xs md:text-xs"
            value={definition}
            onChange={(event) => setDefinition(event.target.value)}
            aria-invalid={Boolean(firstFieldError(state, "definition"))}
            required
          />
          <FieldDescription>
            Creates a new draft version. The definition is validated by the
            API when published.
          </FieldDescription>
          <FieldError>{firstFieldError(state, "definition")}</FieldError>
        </Field>
      </FieldGroup>

      <SubmitButton
        variant="outline"
        className="w-full"
        pendingText="Creating draft…"
      >
        <BookOpenTextIcon />
        Create draft version
      </SubmitButton>
    </form>
  );
}

export function SchemaLifecycleButton({
  categoryId,
  version,
  mode,
}: {
  categoryId: string;
  version: number;
  mode: "publish" | "deprecate";
}) {
  const [open, setOpen] = useState(false);
  const action = mode === "publish" ? publishSchemaAction : deprecateSchemaAction;
  const [state, formAction] = useActionState(
    async (previous: ActionState, formData: FormData) => {
      const result = await action(previous, formData);
      if (result.status === "success") {
        toast.success(result.message ?? "Schema updated.");
        setOpen(false);
      }
      return result;
    },
    initialActionState,
  );

  const isPublish = mode === "publish";

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant={isPublish ? "default" : "ghost"}
          size="sm"
          className={
            isPublish ? undefined : "text-destructive hover:bg-destructive/10 hover:text-destructive"
          }
        >
          {isPublish ? "Publish version" : "Deprecate version"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="categoryId" value={categoryId} />
          <input type="hidden" name="version" value={version} />
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isPublish
                ? `Publish version ${version}?`
                : `Deprecate version ${version}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isPublish
                ? "Publishing makes this schema version the current definition for new structured products in this category."
                : "Deprecation marks this schema version as no longer current. Existing products keep their stored data."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <ActionFeedback state={state} />

          <AlertDialogFooter>
            <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
            <SubmitButton
              variant={isPublish ? "default" : "destructive"}
              pendingText={isPublish ? "Publishing…" : "Deprecating…"}
            >
              {isPublish ? "Publish version" : "Deprecate version"}
            </SubmitButton>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
