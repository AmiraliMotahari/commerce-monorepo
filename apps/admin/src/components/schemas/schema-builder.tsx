"use client";

import { useCallback } from "react";
import { MinusIcon, PlusIcon } from "lucide-react";

import { Badge } from "@shop/ui/components/badge";
import { Button } from "@shop/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@shop/ui/components/card";
import { Checkbox } from "@shop/ui/components/checkbox";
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
import { Switch } from "@shop/ui/components/switch";
import { Textarea } from "@shop/ui/components/textarea";

import {
  humanizeKey,
  type BuilderField,
  type BuilderFieldErrors,
  type BuilderValidationResult,
  type SchemaBuilderDraft,
} from "@/lib/schema-builder";

type SchemaSection = "attributes" | "options";

const sections: SchemaSection[] = ["attributes", "options"];

const fieldTypes: Array<{ value: BuilderField["type"]; label: string }> = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "integer", label: "Whole number" },
  { value: "boolean", label: "Yes/No" },
  { value: "choice", label: "Choice list" },
  { value: "date", label: "Date" },
  { value: "datetime", label: "Date & time" },
];

const metadataFlags: Array<{
  key: "isFilterable" | "isFacetable" | "isSearchable" | "isSortable";
  label: string;
  description: string;
}> = [
  {
    key: "isFilterable",
    label: "Filterable",
    description: "Enable exact filtering and numeric range filters.",
  },
  {
    key: "isFacetable",
    label: "Facetable",
    description: "Show facet counts for this field in search results.",
  },
  {
    key: "isSearchable",
    label: "Searchable",
    description: "Include this field value in catalog full-text search.",
  },
  {
    key: "isSortable",
    label: "Sortable",
    description: "Mark this field as sortable for catalog consumers.",
  },
];

const sectionMeta: Record<
  SchemaSection,
  { title: string; description: string; emptyText: string }
> = {
  attributes: {
    title: "Product attributes",
    description:
      "Shared fields applied to every variant of this product (for example material or weight).",
    emptyText: "No product attributes are defined yet.",
  },
  options: {
    title: "Variant options",
    description:
      "Fields that differ between SKUs (for example size or color).",
    emptyText: "No variant options are defined yet.",
  },
};

function createField(section: SchemaSection): BuilderField {
  return {
    id: `field-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    key: section === "attributes" ? "attribute" : "option",
    label: "",
    description: "",
    type: "text",
    required: false,
    unit: "",
    choices: "",
    isFilterable: false,
    isFacetable: false,
    isSearchable: false,
    isSortable: false,
  };
}

export function SchemaBuilder({
  draft,
  onChange,
  errors,
}: {
  draft: SchemaBuilderDraft;
  onChange: (draft: SchemaBuilderDraft) => void;
  errors?: BuilderValidationResult;
}) {
  const updateField = useCallback(
    (
      section: SchemaSection,
      index: number,
      patch: Partial<BuilderField>,
    ) => {
      const fields = [...draft[section]];
      fields[index] = { ...fields[index], ...patch };
      onChange({ ...draft, [section]: fields });
    },
    [draft, onChange],
  );

  const addField = useCallback(
    (section: SchemaSection) => {
      const fields = [...draft[section], createField(section)];
      onChange({ ...draft, [section]: fields });
    },
    [draft, onChange],
  );

  const removeField = useCallback(
    (section: SchemaSection, index: number) => {
      const fields = draft[section].filter((_field, i) => i !== index);
      onChange({ ...draft, [section]: fields });
    },
    [draft, onChange],
  );

  const getFieldError = (
    section: SchemaSection,
    index: number,
    subKey: keyof BuilderFieldErrors,
  ) => {
    return errors?.fieldErrors[`${section}-${index}`]?.[subKey];
  };

  return (
    <div className="space-y-5">
      {sections.map((section) => {
        const fields = draft[section];
        const meta = sectionMeta[section];
        return (
          <Card key={section}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>{meta.title}</CardTitle>
                  <CardDescription>{meta.description}</CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addField(section)}
                >
                  <PlusIcon />
                  Add field
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {fields.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-4 py-6 text-xs text-muted-foreground">
                  {meta.emptyText}
                </p>
              ) : null}

              {fields.map((field, index) => {
                const fieldId = `${section}-${index}`;
                const isChoice = field.type === "choice";
                const isNumeric =
                  field.type === "number" || field.type === "integer";
                const keyError = getFieldError(section, index, "key");
                const choicesError = getFieldError(section, index, "choices");
                const minError = getFieldError(section, index, "min");
                const maxError = getFieldError(section, index, "max");

                return (
                  <Card
                    key={field.id}
                    className="space-y-3 border border-border p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {field.label || humanizeKey(field.key)}
                        </Badge>
                        <Badge
                          variant={field.required ? "secondary" : "outline"}
                        >
                          Required
                        </Badge>
                      </div>
                      <Button
                        type="button"
                        size="icon-sm"
                        aria-label={`Remove ${field.label || field.key}`}
                        onClick={() => removeField(section, index)}
                      >
                        <MinusIcon />
                      </Button>
                    </div>

                    <FieldGroup className="gap-3">
                      <Field data-invalid={Boolean(keyError)}>
                        <FieldLabel htmlFor={`builder-${fieldId}-key`}>
                          Field key
                        </FieldLabel>
                        <Input
                          id={`builder-${fieldId}-key`}
                          value={field.key}
                          onChange={(event) =>
                            updateField(section, index, {
                              key: event.target.value,
                            })
                          }
                          placeholder="material"
                          aria-invalid={Boolean(keyError)}
                        />
                        <FieldError>{keyError}</FieldError>
                      </Field>

                      <Field>
                        <FieldLabel htmlFor={`builder-${fieldId}-label`}>
                          Display label
                        </FieldLabel>
                        <Input
                          id={`builder-${fieldId}-label`}
                          value={field.label}
                          onChange={(event) =>
                            updateField(section, index, {
                              label: event.target.value,
                            })
                          }
                          placeholder={humanizeKey(field.key)}
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor={`builder-${fieldId}-type`}>
                          Field type
                        </FieldLabel>
                        <NativeSelect
                          id={`builder-${fieldId}-type`}
                          value={field.type}
                          onChange={(event) =>
                            updateField(section, index, {
                              type: event.target
                                .value as BuilderField["type"],
                            })
                          }
                          className="w-full"
                        >
                          {fieldTypes.map((type) => (
                            <NativeSelectOption
                              key={type.value}
                              value={type.value}
                            >
                              {type.label}
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                      </Field>

                      <Field>
                        <FieldLabel htmlFor={`builder-${fieldId}-description`}>
                          Description
                        </FieldLabel>
                        <Textarea
                          id={`builder-${fieldId}-description`}
                          value={field.description}
                          onChange={(event) =>
                            updateField(section, index, {
                              description: event.target.value,
                            })
                          }
                          rows={2}
                          placeholder="Help text for storefront and admin."
                        />
                      </Field>

                      <div className="grid gap-3 sm:grid-cols-4">
                        <div className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                          <Switch
                            id={`builder-${fieldId}-required`}
                            checked={field.required}
                            onCheckedChange={(checked) =>
                              updateField(section, index, {
                                required: checked === true,
                              })
                            }
                          />
                          <span>Required</span>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-muted-foreground">
                            Unit
                          </label>
                          <Input
                            id={`builder-${fieldId}-unit`}
                            value={field.unit}
                            onChange={(event) =>
                              updateField(section, index, {
                                unit: event.target.value,
                              })
                            }
                            placeholder="g"
                          />
                        </div>
                        {isNumeric ? (
                          <div className="space-y-1.5">
                            <label className="text-xs text-muted-foreground">
                              Minimum
                            </label>
                            <Input
                              id={`builder-${fieldId}-min`}
                              type="number"
                              value={field.min ?? ""}
                              onChange={(event) =>
                                updateField(section, index, {
                                  min: event.target.value,
                                })
                              }
                            />
                          </div>
                        ) : null}
                        {isNumeric ? (
                          <div className="space-y-1.5">
                            <label className="text-xs text-muted-foreground">
                              Maximum
                            </label>
                            <Input
                              id={`builder-${fieldId}-max`}
                              type="number"
                              value={field.max ?? ""}
                              onChange={(event) =>
                                updateField(section, index, {
                                  max: event.target.value,
                                })
                              }
                            />
                          </div>
                        ) : null}
                      </div>

                      {isChoice ? (
                        <Field>
                          <FieldLabel htmlFor={`builder-${fieldId}-choices`}>
                            Choice values
                          </FieldLabel>
                          <Textarea
                            id={`builder-${fieldId}-choices`}
                            value={field.choices ?? ""}
                            onChange={(event) =>
                              updateField(section, index, {
                                choices: event.target.value,
                              })
                            }
                            rows={3}
                            spellCheck={false}
                            placeholder="S\nM\nL"
                          />
                          <FieldDescription>
                            One choice value per line.
                          </FieldDescription>
                          <FieldError>{choicesError}</FieldError>
                        </Field>
                      ) : null}

                      {isNumeric ? (
                        <div className="space-y-2">
                          <FieldError>{minError}</FieldError>
                          <FieldError>{maxError}</FieldError>
                        </div>
                      ) : null}

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">
                          Storefront metadata
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {metadataFlags.map((flag) => {
                            const flagValue = Boolean(field[flag.key]);
                            return (
                              <label
                                key={flag.key}
                                className="cursor-pointer flex items-start gap-2 text-sm text-muted-foreground"
                              >
                                <Checkbox
                                  id={`builder-${fieldId}-${flag.key}`}
                                  checked={flagValue}
                                  onCheckedChange={(checked) =>
                                    updateField(section, index, {
                                      [flag.key]: checked === true,
                                    })
                                  }
                                />
                                <div className="space-y-0.5">
                                  <span className="font-medium">
                                    {flag.label}
                                  </span>
                                  <span className="text-xs opacity-80">
                                    {flag.description}
                                  </span>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </FieldGroup>
                  </Card>
                );
              })}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
