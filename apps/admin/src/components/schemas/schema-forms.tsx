"use client";

import { useCallback, useMemo, useState } from "react";
import { useStateAction } from "next-safe-action/hooks";

import { AlertTriangleIcon, BookOpenTextIcon } from "lucide-react";

import {
  Alert,
  AlertDescription,
} from "@shop/ui/components/alert";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@shop/ui/components/tabs";
import { Button } from "@shop/ui/components/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { NativeSelect, NativeSelectOption } from "@shop/ui/components/native-select";
import { Textarea } from "@shop/ui/components/textarea";
import { toast } from "sonner";

import {
  createSchemaAction,
  deprecateSchemaAction,
  publishSchemaAction,
} from "@/actions/schemas";
import { SchemaBuilder } from "@/components/schemas/schema-builder";
import { ActionFeedback } from "@/components/shared/action-feedback";
import { SubmitButton } from "@/components/shared/submit-button";
import { firstFieldError } from "@/lib/action-result";
import type { CategoryResponse } from "@/lib/api/contracts";
import {
  buildSchemaDefinition,
  definitionToBuilderDraft,
  emptyDraft,
  schemaBuilderExample,
  type SchemaBuilderDraft,
} from "@/lib/schema-builder";
import { prettyJson } from "@/lib/format";

export function SchemaCreateForm({
  categories,
  selectedCategoryId,
}: {
  categories: CategoryResponse[];
  selectedCategoryId?: string;
}) {
  const [categoryId, setCategoryId] = useState(selectedCategoryId ?? "");
  const [draft, setDraft] = useState<SchemaBuilderDraft>(emptyDraft);
  const [mode, setMode] = useState<"builder" | "advanced">("builder");
  const [advancedJson, setAdvancedJson] = useState("");
  const [advancedError, setAdvancedError] = useState<string | null>(null);
  const { formAction, result, isPending } = useStateAction(createSchemaAction);

  const { definition, validation } = useMemo(
    () => buildSchemaDefinition(draft),
    [draft],
  );

  const definitionJson = JSON.stringify(definition);

  const advancedValid = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(advancedJson);
      return Boolean(parsed) && typeof parsed === "object" && !Array.isArray(parsed);
    } catch {
      return false;
    }
  }, [advancedJson]);

  const handleModeChange = useCallback(
    (nextMode: "builder" | "advanced") => {
      if (nextMode === "advanced") {
        setMode("advanced");
        setAdvancedJson(prettyJson(definition));
        setAdvancedError(null);
        return;
      }

      try {
        const parsed: unknown = JSON.parse(advancedJson);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("Definition must be a JSON object.");
        }
        const parsedRecord = parsed as Record<string, unknown>;
        const converted = definitionToBuilderDraft(parsedRecord);
        if ("error" in converted) {
          setAdvancedError(converted.error);
          return;
        }
        setDraft(converted.draft);
        setMode("builder");
        setAdvancedError(null);
      } catch {
        setAdvancedError("Enter a valid JSON object.");
      }
    },
    [advancedJson, definition],
  );

  const disabled =
    !categoryId ||
    (mode === "builder" ? !validation.valid : !advancedValid);

  return (
    <form action={formAction} className="space-y-5">
      <ActionFeedback result={result} />

      <FieldGroup className="gap-4">
        <Field
          data-invalid={Boolean(firstFieldError(result, "categoryId"))}
        >
          <FieldLabel htmlFor="schema-create-category">Category</FieldLabel>
          <NativeSelect
            id="schema-create-category"
            name="categoryId"
            className="w-full [&_select]:h-9 [&_select]:md:text-sm"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            aria-invalid={Boolean(firstFieldError(result, "categoryId"))}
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
          <FieldError>{firstFieldError(result, "categoryId")}</FieldError>
        </Field>
      </FieldGroup>

      <Tabs value={mode} onValueChange={handleModeChange}>
        <TabsList className="w-full">
          <TabsTrigger value="builder">Visual builder</TabsTrigger>
          <TabsTrigger value="advanced">Advanced JSON</TabsTrigger>
        </TabsList>

        <TabsContent value="builder" className="mt-4 space-y-4">
          {mode === "builder" && !validation.valid && (
            <Alert variant="destructive">
              <AlertTriangleIcon />
              <AlertDescription>{validation.messages.join(" ")}</AlertDescription>
            </Alert>
          )}
          <SchemaBuilder
            draft={draft}
            onChange={setDraft}
            errors={validation}
          />
        </TabsContent>

        <TabsContent value="advanced" className="mt-4 space-y-4">
          <Field>
            <FieldLabel htmlFor="schema-advanced-definition">
              Definition (JSON object)
            </FieldLabel>
            <Textarea
              id="schema-advanced-definition"
              name="definition"
              rows={10}
              spellCheck={false}
              className="min-h-48 font-mono text-xs md:text-xs"
              value={advancedJson}
              onChange={(event) => setAdvancedJson(event.target.value)}
              aria-invalid={!advancedValid}
            />
            <FieldError>
              {advancedError ?? (advancedValid ? undefined : "Enter a valid JSON object.")}
            </FieldError>
          </Field>

          {advancedError ? (
            <Alert variant="destructive">
              <AlertTriangleIcon />
              <AlertDescription>{advancedError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-2">
            <p className="font-medium">Example definition</p>
            <pre className="overflow-x-auto font-mono text-[11px] leading-5 text-muted-foreground">
              {prettyJson(schemaBuilderExample)}
            </pre>
            <Button type="button" size="sm" onClick={() => {
              setAdvancedJson(prettyJson(schemaBuilderExample));
              setAdvancedError(null);
            }}>
              Use example
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      <input
        type="hidden"
        name="definition"
        value={mode === "builder" ? definitionJson : advancedJson}
      />

      <SubmitButton
        variant="outline"
        className="w-full"
        pendingText="Creating draft…"
        pending={isPending}
        disabled={disabled}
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
  const { formAction, result, isPending } = useStateAction(action, {
    onSuccess: ({ data }) => {
      toast.success(data?.message ?? "Schema updated.");
      setOpen(false);
    },
  });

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

          <ActionFeedback result={result} />

          <AlertDialogFooter>
            <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
            <SubmitButton
              variant={isPublish ? "default" : "destructive"}
              pendingText={isPublish ? "Publishing…" : "Deprecating…"}
              pending={isPending}
            >
              {isPublish ? "Publish version" : "Deprecate version"}
            </SubmitButton>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
