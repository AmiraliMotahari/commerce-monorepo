"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangleIcon } from "lucide-react";

import { Alert, AlertDescription } from "@shop/ui/components/alert";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@shop/ui/components/field";
import { Input } from "@shop/ui/components/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@shop/ui/components/native-select";
import { Textarea } from "@shop/ui/components/textarea";

import {
  buildCatalogExample,
  fieldInputValues,
  parseJsonObjectText,
  serializeCatalogFields,
  unknownFieldValues,
  type CatalogSchemaSection,
} from "@/lib/catalog-schema";
import { prettyJson } from "@/lib/format";

export function SchemaObjectEditor({
  idPrefix,
  section,
  value,
  onChange,
  invalid = false,
  compact = false,
}: {
  idPrefix: string;
  section: CatalogSchemaSection;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  compact?: boolean;
}) {
  const initial = parseJsonObjectText(value);
  const [inputs, setInputs] = useState<Record<string, string>>(() =>
    fieldInputValues(section, initial ?? {}),
  );
  const [extra, setExtra] = useState<Record<string, unknown>>(() =>
    unknownFieldValues(section, initial ?? {}),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const lastEmittedRef = useRef(value);

  useEffect(() => {
    if (value === lastEmittedRef.current) return;

    const parsed = parseJsonObjectText(value) ?? {};
    setInputs(fieldInputValues(section, parsed));
    setExtra(unknownFieldValues(section, parsed));
    setErrors({});
    lastEmittedRef.current = value;
  }, [section, value]);

  function updateField(key: string, nextInput: string) {
    const nextInputs = { ...inputs, [key]: nextInput };
    setInputs(nextInputs);

    const serialized = serializeCatalogFields(section, nextInputs, extra);
    setErrors(serialized.errors);

    const nextValue = JSON.stringify(serialized.value);
    lastEmittedRef.current = nextValue;
    onChange(nextValue);
  }

  if (!section.supported) {
    return (
      <div className="space-y-3">
        <Alert>
          <AlertTriangleIcon />
          <AlertDescription>
            {section.reason ??
              "This schema uses advanced rules. Enter a JSON object manually."}
          </AlertDescription>
        </Alert>
        <Textarea
          id={`${idPrefix}-json`}
          rows={compact ? 4 : 6}
          spellCheck={false}
          className={
            compact
              ? "min-h-24 bg-background font-mono text-xs md:text-xs"
              : "min-h-32 bg-background font-mono text-xs md:text-xs"
          }
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={invalid}
          placeholder="{}"
        />
        <FieldDescription>
          Enter a JSON object. The API validates it against the category
          schema when you save.
        </FieldDescription>
      </div>
    );
  }

  if (section.fields.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
        No fields are defined for this schema section. An empty object{" "}
        <code className="font-mono">{"{}"}</code> will be saved.
      </p>
    );
  }

  const preview = parseJsonObjectText(value);
  const hasOptionalFields = section.fields.some((field) => !field.required);
  const gridClass = compact
    ? "grid gap-3 sm:grid-cols-2"
    : "grid gap-4 sm:grid-cols-2";

  return (
    <div className={compact ? "space-y-3" : "space-y-4"}>
      <FieldGroup className={compact ? "gap-3" : "gap-4"}>
        <div className={gridClass}>
          {section.fields.map((field) => {
            const inputId = `${idPrefix}-${field.key}`;
            const fieldError = errors[field.key];
            const fieldInvalid = invalid || Boolean(fieldError);
            const inputValue = inputs[field.key] ?? "";
            const label = `${field.label}${field.unit ? ` (${field.unit})` : ""}`;

            return (
              <Field key={field.key} data-invalid={fieldInvalid}>
                <FieldLabel htmlFor={inputId}>
                  {label}
                  {field.required ? (
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  ) : null}
                </FieldLabel>

                {field.kind === "enum" ? (
                  <NativeSelect
                    id={inputId}
                    className="w-full [&_select]:h-9 [&_select]:bg-background [&_select]:md:text-sm"
                    value={inputValue}
                    onChange={(event) =>
                      updateField(field.key, event.target.value)
                    }
                    aria-invalid={fieldInvalid}
                    required={field.required}
                  >
                    <NativeSelectOption value="">
                      Select {field.label.toLowerCase()}
                    </NativeSelectOption>
                    {field.options?.map((option) => (
                      <NativeSelectOption
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                ) : field.kind === "boolean" ? (
                  <NativeSelect
                    id={inputId}
                    className="w-full [&_select]:h-9 [&_select]:bg-background [&_select]:md:text-sm"
                    value={inputValue}
                    onChange={(event) =>
                      updateField(field.key, event.target.value)
                    }
                    aria-invalid={fieldInvalid}
                    required={field.required}
                  >
                    {!field.required ? (
                      <NativeSelectOption value="">Not set</NativeSelectOption>
                    ) : (
                      <NativeSelectOption value="" disabled>
                        Select an option
                      </NativeSelectOption>
                    )}
                    <NativeSelectOption value="true">Yes</NativeSelectOption>
                    <NativeSelectOption value="false">No</NativeSelectOption>
                  </NativeSelect>
                ) : (
                  <Input
                    id={inputId}
                    type={
                      field.kind === "number" || field.kind === "integer"
                        ? "number"
                        : field.kind === "date"
                          ? "date"
                          : "text"
                    }
                    inputMode={
                      field.kind === "number"
                        ? "decimal"
                        : field.kind === "integer"
                          ? "numeric"
                          : undefined
                    }
                    min={
                      field.kind === "number" || field.kind === "integer"
                        ? field.min
                        : undefined
                    }
                    max={
                      field.kind === "number" || field.kind === "integer"
                        ? field.max
                        : undefined
                    }
                    step={
                      field.kind === "integer"
                        ? 1
                        : field.kind === "number"
                          ? "any"
                          : undefined
                    }
                    minLength={
                      field.kind === "text" ? field.minLength : undefined
                    }
                    maxLength={
                      field.kind === "text" ? field.maxLength : undefined
                    }
                    className={`h-9 bg-background md:text-sm ${
                      field.kind === "number" || field.kind === "integer"
                        ? "tabular-nums"
                        : ""
                    }`}
                    value={inputValue}
                    onChange={(event) =>
                      updateField(field.key, event.target.value)
                    }
                    placeholder={
                      field.placeholder ??
                      (field.kind === "datetime"
                        ? "2026-01-01T12:00:00Z"
                        : undefined)
                    }
                    aria-invalid={fieldInvalid}
                    required={field.required}
                  />
                )}

                {field.description ? (
                  <FieldDescription>{field.description}</FieldDescription>
                ) : null}
                <FieldError>{fieldError}</FieldError>
              </Field>
            );
          })}
        </div>
      </FieldGroup>

      <details className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
        <summary className="cursor-pointer select-none font-medium text-muted-foreground">
          JSON preview{hasOptionalFields ? " · optional fields may be left blank" : ""}
        </summary>
        <div className="mt-2 space-y-3">
          <div>
            <p className="font-medium text-muted-foreground">Current value</p>
            <pre className="mt-1 overflow-x-auto rounded-md bg-background px-2 py-1.5 font-mono text-[11px] leading-5">
              {prettyJson(preview ?? {})}
            </pre>
          </div>
          {!preview || Object.keys(preview).length === 0 ? (
            <div>
              <p className="font-medium text-muted-foreground">Example</p>
              <pre className="mt-1 overflow-x-auto rounded-md bg-background px-2 py-1.5 font-mono text-[11px] leading-5">
                {prettyJson(buildCatalogExample(section))}
              </pre>
            </div>
          ) : null}
        </div>
      </details>
    </div>
  );
}
