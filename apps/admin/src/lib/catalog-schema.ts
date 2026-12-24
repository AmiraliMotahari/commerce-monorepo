import type { CategorySchemaResponse } from "./api/contracts";

export type CatalogSchemaSectionName = "attributes" | "options";

export type CatalogSchemaFieldKind =
  | "text"
  | "number"
  | "integer"
  | "boolean"
  | "enum"
  | "date"
  | "datetime";

export type CatalogSchemaOption = {
  label: string;
  value: string;
  rawValue: string | number | boolean;
};

export type CatalogSchemaField = {
  key: string;
  label: string;
  description?: string;
  placeholder?: string;
  unit?: string;
  kind: CatalogSchemaFieldKind;
  required: boolean;
  options?: CatalogSchemaOption[];
  min?: number;
  max?: number;
  exclusiveMin?: number;
  exclusiveMax?: number;
  minLength?: number;
  maxLength?: number;
  example?: string | number | boolean;
  order: number;
};

export type CatalogSchemaSection = {
  supported: boolean;
  fields: CatalogSchemaField[];
  reason?: string;
};

export type CatalogSchemaView = {
  attributes: CatalogSchemaSection;
  options: CatalogSchemaSection;
};

type MetadataEntry = {
  scope?: string;
  label?: string;
  description?: string;
  unit?: string;
  placeholder?: string;
  order?: number;
  isRequired?: boolean;
  example?: string | number | boolean;
};

export type SerializedCatalogFields = {
  value: Record<string, unknown>;
  errors: Record<string, string>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isPrimitive(value: unknown): value is string | number | boolean {
  return (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  );
}

export function humanizeFieldKey(key: string) {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return key;
  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function metadataFor(
  root: Record<string, unknown>,
  key: string,
  scope: "product" | "variant",
): MetadataEntry | undefined {
  if (!isRecord(root.metadata)) return undefined;
  const raw = root.metadata[key];
  if (!isRecord(raw)) return undefined;

  const entryScope = typeof raw.scope === "string" ? raw.scope : undefined;
  if (entryScope && entryScope !== scope) return undefined;

  const label =
    typeof raw.label === "string"
      ? raw.label
      : typeof raw.title === "string"
        ? raw.title
        : undefined;
  const description =
    typeof raw.description === "string"
      ? raw.description
      : typeof raw.help === "string"
        ? raw.help
        : undefined;

  return {
    scope: entryScope,
    label,
    description,
    unit: typeof raw.unit === "string" ? raw.unit : undefined,
    placeholder:
      typeof raw.placeholder === "string" ? raw.placeholder : undefined,
    order: typeof raw.order === "number" ? raw.order : undefined,
    isRequired: typeof raw.isRequired === "boolean" ? raw.isRequired : undefined,
    example: isPrimitive(raw.example) ? raw.example : undefined,
  };
}

function optionLabel(value: string | number | boolean) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

const unsupportedFieldKeywords = new Set([
  "$ref",
  "allOf",
  "anyOf",
  "oneOf",
  "not",
  "if",
  "then",
  "else",
  "patternProperties",
  "dependentSchemas",
  "unevaluatedProperties",
]);

function parseField(
  key: string,
  schema: unknown,
  metadata: MetadataEntry | undefined,
  requiredKeys: Set<string>,
  index: number,
): CatalogSchemaField | null {
  if (!isRecord(schema)) return null;
  if (Object.keys(schema).some((name) => unsupportedFieldKeywords.has(name))) {
    return null;
  }

  const type = typeof schema.type === "string" ? schema.type : undefined;
  if (!type) return null;

  let kind: CatalogSchemaFieldKind;
  let options: CatalogSchemaOption[] | undefined;

  if (Array.isArray(schema.enum)) {
    if (schema.enum.length === 0 || !schema.enum.every(isPrimitive)) {
      return null;
    }
    kind = "enum";
    options = schema.enum.map((value) => ({
      label: optionLabel(value),
      value: String(value),
      rawValue: value,
    }));
  } else if (type === "string") {
    if (schema.format === "date") kind = "date";
    else if (schema.format === "date-time") kind = "datetime";
    else kind = "text";
  } else if (type === "number") {
    kind = "number";
  } else if (type === "integer") {
    kind = "integer";
  } else if (type === "boolean") {
    kind = "boolean";
  } else {
    return null;
  }

  const exampleCandidate =
    isPrimitive(schema.default) && schema.default !== null
      ? schema.default
      : Array.isArray(schema.examples) && isPrimitive(schema.examples[0])
        ? schema.examples[0]
        : metadata?.example;

  const example =
    exampleCandidate !== undefined &&
    (kind === "text" ||
      kind === "date" ||
      kind === "datetime" ||
      (kind === "number" && typeof exampleCandidate === "number") ||
      (kind === "integer" && typeof exampleCandidate === "number") ||
      (kind === "boolean" && typeof exampleCandidate === "boolean") ||
      (kind === "enum" &&
        options?.some((option) => option.rawValue === exampleCandidate)))
      ? exampleCandidate
      : undefined;

  const min =
    typeof schema.minimum === "number" ? schema.minimum : undefined;
  const max =
    typeof schema.maximum === "number" ? schema.maximum : undefined;
  const exclusiveMin =
    typeof schema.exclusiveMinimum === "number"
      ? schema.exclusiveMinimum
      : undefined;
  const exclusiveMax =
    typeof schema.exclusiveMaximum === "number"
      ? schema.exclusiveMaximum
      : undefined;
  const minLength =
    typeof schema.minLength === "number" ? schema.minLength : undefined;
  const maxLength =
    typeof schema.maxLength === "number" ? schema.maxLength : undefined;
  const description =
    metadata?.description ??
    (typeof schema.description === "string" ? schema.description : undefined);
  const label =
    metadata?.label ??
    (typeof schema.title === "string"
      ? schema.title
      : humanizeFieldKey(key));

  return {
    key,
    label,
    description,
    placeholder: metadata?.placeholder,
    unit: metadata?.unit,
    kind,
    required: requiredKeys.has(key) || metadata?.isRequired === true,
    options,
    min,
    max,
    exclusiveMin,
    exclusiveMax,
    minLength,
    maxLength,
    example,
    order: metadata?.order ?? index,
  };
}

function unsupportedSection(reason: string): CatalogSchemaSection {
  return { supported: false, fields: [], reason };
}

function parseSection(
  rawSection: unknown,
  root: Record<string, unknown>,
  scope: "product" | "variant",
  name: CatalogSchemaSectionName,
): CatalogSchemaSection {
  if (!isRecord(rawSection) || rawSection.type !== "object") {
    return unsupportedSection(
      `The ${name} schema is not an object schema, so use the JSON editor.`,
    );
  }

  const rawProperties = rawSection.properties;
  if (rawProperties !== undefined && !isRecord(rawProperties)) {
    return unsupportedSection(
      `The ${name} schema has invalid properties, so use the JSON editor.`,
    );
  }

  const propertyEntries = Object.entries(
    isRecord(rawProperties) ? rawProperties : {},
  );

  if (propertyEntries.length === 0) {
    if (
      rawSection.additionalProperties === true ||
      isRecord(rawSection.additionalProperties)
    ) {
      return unsupportedSection(
        `The ${name} schema accepts freeform properties, so use the JSON editor.`,
      );
    }
    return { supported: true, fields: [] };
  }

  const requiredKeys = new Set(
    Array.isArray(rawSection.required)
      ? rawSection.required.filter(
          (value): value is string => typeof value === "string",
        )
      : [],
  );

  const fields: CatalogSchemaField[] = [];
  for (const [index, [key, property]] of propertyEntries.entries()) {
    const field = parseField(
      key,
      property,
      metadataFor(root, key, scope),
      requiredKeys,
      index,
    );
    if (!field) {
      return unsupportedSection(
        `The ${name} field “${humanizeFieldKey(key)}” uses nested or conditional rules, so use the JSON editor.`,
      );
    }
    fields.push(field);
  }

  fields.sort((left, right) => left.order - right.order);

  return { supported: true, fields };
}

export function parseCatalogSchema(definition: unknown): CatalogSchemaView {
  if (!isRecord(definition)) {
    return {
      attributes: unsupportedSection(
        "The category schema definition is not available, so use the JSON editor.",
      ),
      options: unsupportedSection(
        "The category schema definition is not available, so use the JSON editor.",
      ),
    };
  }

  return {
    attributes: parseSection(
      definition.attributes,
      definition,
      "product",
      "attributes",
    ),
    options: parseSection(
      definition.options,
      definition,
      "variant",
      "options",
    ),
  };
}

export function getCatalogSchemaSection(
  schema: CategorySchemaResponse | null | undefined,
  section: CatalogSchemaSectionName,
) {
  if (!schema) return null;
  return parseCatalogSchema(schema.definition)[section];
}

export function parseJsonObjectText(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function inputValueFor(field: CatalogSchemaField, value: unknown) {
  if (value === undefined || value === null) return "";
  if (field.kind === "enum") {
    const option = field.options?.find(
      (candidate) => candidate.rawValue === value,
    );
    return option?.value ?? "";
  }
  if (field.kind === "boolean") {
    if (value === true) return "true";
    if (value === false) return "false";
    return "";
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }
  if (typeof value === "string") return value;
  return "";
}

export function fieldInputValues(
  section: CatalogSchemaSection,
  value: unknown,
): Record<string, string> {
  const source = isRecord(value) ? value : {};
  const inputs: Record<string, string> = {};
  for (const field of section.fields) {
    inputs[field.key] = inputValueFor(field, source[field.key]);
  }
  return inputs;
}

export function unknownFieldValues(
  section: CatalogSchemaSection,
  value: unknown,
): Record<string, unknown> {
  if (!isRecord(value)) return {};
  const known = new Set(section.fields.map((field) => field.key));
  return Object.fromEntries(
    Object.entries(value).filter(([key]) => !known.has(key)),
  );
}

function serializeFieldInput(
  field: CatalogSchemaField,
  input: string,
): { present: boolean; value?: unknown; error?: string } {
  if (field.kind === "enum") {
    if (input === "") return { present: false };
    const option = field.options?.find((candidate) => candidate.value === input);
    if (!option) return { present: false, error: "Choose a valid option." };
    return { present: true, value: option.rawValue };
  }

  if (field.kind === "boolean") {
    if (input === "") return { present: false };
    if (input === "true") return { present: true, value: true };
    if (input === "false") return { present: true, value: false };
    return { present: false, error: "Choose Yes or No." };
  }

  if (field.kind === "number" || field.kind === "integer") {
    const trimmed = input.trim();
    if (trimmed === "") return { present: false };
    const numeric = Number(trimmed);
    if (!Number.isFinite(numeric)) {
      return { present: false, error: `${field.label} must be a number.` };
    }
    if (field.kind === "integer" && !Number.isInteger(numeric)) {
      return {
        present: false,
        error: `${field.label} must be a whole number.`,
      };
    }
    if (field.min !== undefined && numeric < field.min) {
      return {
        present: false,
        error: `${field.label} must be at least ${field.min}.`,
      };
    }
    if (field.exclusiveMin !== undefined && numeric <= field.exclusiveMin) {
      return {
        present: false,
        error: `${field.label} must be greater than ${field.exclusiveMin}.`,
      };
    }
    if (field.max !== undefined && numeric > field.max) {
      return {
        present: false,
        error: `${field.label} must be at most ${field.max}.`,
      };
    }
    if (field.exclusiveMax !== undefined && numeric >= field.exclusiveMax) {
      return {
        present: false,
        error: `${field.label} must be less than ${field.exclusiveMax}.`,
      };
    }
    return { present: true, value: numeric };
  }

  if (input === "") return { present: false };
  if (field.minLength !== undefined && input.length < field.minLength) {
    return {
      present: false,
      error: `${field.label} must be at least ${field.minLength} characters.`,
    };
  }
  if (field.maxLength !== undefined && input.length > field.maxLength) {
    return {
      present: false,
      error: `${field.label} must be at most ${field.maxLength} characters.`,
    };
  }
  return { present: true, value: input };
}

export function serializeCatalogFields(
  section: CatalogSchemaSection,
  inputs: Record<string, string>,
  base: Record<string, unknown> = {},
): SerializedCatalogFields {
  const value: Record<string, unknown> = { ...base };
  const errors: Record<string, string> = {};

  for (const field of section.fields) {
    const serialized = serializeFieldInput(field, inputs[field.key] ?? "");
    if (serialized.error) {
      errors[field.key] = serialized.error;
      delete value[field.key];
      continue;
    }
    if (serialized.present) {
      value[field.key] = serialized.value;
      continue;
    }
    delete value[field.key];
    if (field.required) {
      errors[field.key] = `${field.label} is required.`;
    }
  }

  return { value, errors };
}

function exampleValueFor(field: CatalogSchemaField) {
  if (field.example !== undefined) return field.example;
  if (field.options?.length) return field.options[0]?.rawValue;
  if (field.kind === "boolean") return true;
  if (field.kind === "number" || field.kind === "integer") {
    if (field.min !== undefined) return field.min;
    if (field.exclusiveMin !== undefined) return field.exclusiveMin + 1;
    return 1;
  }
  if (field.kind === "date") return "2026-01-01";
  if (field.kind === "datetime") return "2026-01-01T12:00:00Z";
  return field.placeholder ?? "example";
}

export function buildCatalogExample(section: CatalogSchemaSection) {
  const example: Record<string, unknown> = {};
  for (const field of section.fields) {
    example[field.key] = exampleValueFor(field);
  }
  return example;
}

function formatLooseValue(value: unknown) {
  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function formatFieldValue(field: CatalogSchemaField, value: unknown) {
  if (field.kind === "boolean" && typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (field.kind === "enum") {
    const option = field.options?.find(
      (candidate) => candidate.rawValue === value,
    );
    if (option) return option.label;
  }
  const formatted = formatLooseValue(value);
  if (
    field.unit &&
    (typeof value === "number" || typeof value === "string") &&
    value !== ""
  ) {
    return `${formatted} ${field.unit}`;
  }
  return formatted;
}

export function summarizeCatalogValue(
  section: CatalogSchemaSection | null,
  value: unknown,
) {
  if (!isRecord(value)) return [];
  const fieldsByKey = new Map(
    (section?.fields ?? []).map((field) => [field.key, field]),
  );

  return Object.entries(value).map(([key, raw]) => {
    const field = fieldsByKey.get(key);
    return {
      key,
      label: field?.label ?? humanizeFieldKey(key),
      displayValue: field
        ? formatFieldValue(field, raw)
        : formatLooseValue(raw),
    };
  });
}
