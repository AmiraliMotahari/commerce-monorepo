export type BuilderFieldType =
  | "text"
  | "number"
  | "integer"
  | "boolean"
  | "choice"
  | "date"
  | "datetime";

export type BuilderScope = "product" | "variant";

export type BuilderField = {
  id: string;
  key: string;
  label: string;
  description: string;
  type: BuilderFieldType;
  required: boolean;
  unit: string;
  min?: string;
  max?: string;
  choices?: string;
  isFilterable: boolean;
  isFacetable: boolean;
  isSearchable: boolean;
  isSortable: boolean;
};

export type SchemaBuilderDraft = {
  attributes: BuilderField[];
  options: BuilderField[];
};

export const emptyDraft: SchemaBuilderDraft = {
  attributes: [],
  options: [],
};

export function choiceStringToValues(choices: string): string[] {
  return choices
    .split("\n")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

export function choiceValuesToString(values: string[]): string {
  return values.join("\n");
}

export function humanizeKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function isValidKey(key: string): boolean {
  if (!key || key.trim() === "") return false;
  return /^[A-Za-z][A-Za-z0-9_-]*$/.test(key);
}

export function hasDuplicateKeys(draft: SchemaBuilderDraft): string[] {
  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const field of [...draft.attributes, ...draft.options]) {
    if (seen.has(field.key)) {
      duplicates.push(field.key);
    } else {
      seen.add(field.key);
    }
  }
  return duplicates;
}

export type BuilderFieldErrors = {
  key?: string;
  choices?: string;
  min?: string;
  max?: string;
};

export type BuilderValidationResult = {
  valid: boolean;
  fieldErrors: Record<string, BuilderFieldErrors>;
  sectionErrors: { attributes?: string; options?: string };
  messages: string[];
};

export function validateBuilderDraft(draft: SchemaBuilderDraft): BuilderValidationResult {
  const fieldErrors: Record<string, BuilderFieldErrors> = {};
  const sectionErrors: { attributes?: string; options?: string } = {};
  const messages: string[] = [];

  const sections: Array<{ name: "attributes" | "options"; fields: BuilderField[] }> = [
    { name: "attributes", fields: draft.attributes },
    { name: "options", fields: draft.options },
  ];

  const duplicates = hasDuplicateKeys(draft);
  if (duplicates.length > 0) {
    messages.push(`Field keys must be unique across attributes and options: ${duplicates.join(", ")}`);
  }

  for (const section of sections) {
    let sectionError: string | undefined;
    const fields = section.fields;

    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      const fieldId = `${section.name}-${i}`;

      if (!isValidKey(field.key)) {
        fieldErrors[fieldId] = fieldErrors[fieldId] || {};
        fieldErrors[fieldId].key = "Field key must be non-empty and match [A-Za-z][A-Za-z0-9_-]*";
        messages.push(`Field key must match [A-Za-z][A-Za-z0-9_-]*`);
      }

      if (field.type === "choice") {
        if (choiceStringToValues(field.choices ?? "").length === 0) {
          fieldErrors[fieldId] = fieldErrors[fieldId] || {};
          fieldErrors[fieldId].choices = "Choice fields must have at least one choice value";
          messages.push(`Choice fields must have at least one choice value`);
        }
      }

      if (field.type === "number" || field.type === "integer") {
        if (field.min !== undefined && field.min !== "") {
          const minNumber = Number(field.min);
          if (!Number.isFinite(minNumber)) {
            fieldErrors[fieldId] = fieldErrors[fieldId] || {};
            fieldErrors[fieldId].min = "Minimum must be a finite number";
            messages.push("Minimum must be a finite number");
          }
        }
        if (field.max !== undefined && field.max !== "") {
          const maxNumber = Number(field.max);
          if (!Number.isFinite(maxNumber)) {
            fieldErrors[fieldId] = fieldErrors[fieldId] || {};
            fieldErrors[fieldId].max = "Maximum must be a finite number";
            messages.push("Maximum must be a finite number");
          }
        }
        if (
          field.min !== undefined &&
          field.max !== undefined &&
          field.min !== "" &&
          field.max !== "" &&
          Number(field.min) > Number(field.max)
        ) {
          fieldErrors[fieldId] = fieldErrors[fieldId] || {};
          fieldErrors[fieldId].min = "Minimum must be less than or equal to maximum";
          messages.push("Minimum must be less than or equal to maximum");
        }
      }

      if (duplicates.includes(field.key)) {
        fieldErrors[fieldId] = fieldErrors[fieldId] || {};
        fieldErrors[fieldId].key = "Field key must be unique across attributes and options";
      }
    }

    sectionErrors[section.name] = sectionError;
  }

  return {
    valid: sectionErrors.attributes === undefined && sectionErrors.options === undefined,
    fieldErrors,
    sectionErrors,
    messages,
  };
}

export function jsonSchemaType(type: BuilderFieldType): string {
  if (type === "choice") return "string";
  return type;
}

export function buildSchemaDefinition(draft: SchemaBuilderDraft): {
  definition: Record<string, unknown>;
  validation: BuilderValidationResult;
} {
  const validation = validateBuilderDraft(draft);
  const requiredAttributes = draft.attributes
    .filter((field) => field.key && field.required)
    .map((field) => field.key);
  const requiredOptions = draft.options
    .filter((field) => field.key && field.required)
    .map((field) => field.key);

  const attributesMetadata: Record<string, unknown> = {};
  const optionsMetadata: Record<string, unknown> = {};

  const attributesProperties: Record<string, unknown> = {};
  const optionsProperties: Record<string, unknown> = {};

  const addProperty = (
    section: "attributes" | "options",
    field: BuilderField,
    properties: Record<string, unknown>,
  ) => {
    const property: Record<string, unknown> = { type: jsonSchemaType(field.type) };
    if (field.description) property.description = field.description;
    if (field.unit) property.unit = field.unit;
    if (field.min !== undefined && field.min !== "") property.minimum = Number(field.min);
    if (field.max !== undefined && field.max !== "") property.maximum = Number(field.max);
    if (field.type === "choice") {
      const values = choiceStringToValues(field.choices ?? "");
      if (values.length > 0) property.enum = values;
    }
    if (field.type === "date") property.format = "date";
    if (field.type === "datetime") property.format = "date-time";
    properties[field.key] = property;
  };

  let orderIndex = 0;
  for (const field of draft.attributes) {
    addProperty("attributes", field, attributesProperties);
    attributesMetadata[field.key] = {
      scope: "product",
      label: field.label || humanizeKey(field.key),
      order: orderIndex++,
      ...(field.description ? { description: field.description } : {}),
      ...(field.unit ? { unit: field.unit } : {}),
      ...(field.isFilterable ? { isFilterable: true } : {}),
      ...(field.isFacetable ? { isFacetable: true } : {}),
      ...(field.isSearchable ? { isSearchable: true } : {}),
      ...(field.isSortable ? { isSortable: true } : {}),
    };
  }

  for (const field of draft.options) {
    addProperty("options", field, optionsProperties);
    optionsMetadata[field.key] = {
      scope: "variant",
      label: field.label || humanizeKey(field.key),
      order: orderIndex++,
      ...(field.description ? { description: field.description } : {}),
      ...(field.unit ? { unit: field.unit } : {}),
      ...(field.isFilterable ? { isFilterable: true } : {}),
      ...(field.isFacetable ? { isFacetable: true } : {}),
      ...(field.isSearchable ? { isSearchable: true } : {}),
      ...(field.isSortable ? { isSortable: true } : {}),
    };
  }

  const definition: Record<string, unknown> = {
    attributes: {
      type: "object",
      additionalProperties: false,
      required: requiredAttributes,
      properties: attributesProperties,
    },
    options: {
      type: "object",
      additionalProperties: false,
      required: requiredOptions,
      properties: optionsProperties,
    },
    metadata: { ...attributesMetadata, ...optionsMetadata },
  };

  return { definition, validation };
}

export const schemaBuilderExample: Record<string, unknown> = {
  attributes: {
    type: "object",
    additionalProperties: false,
    required: ["material", "weight"],
    properties: {
      material: { type: "string", enum: ["cotton", "wool"] },
      weight: { type: "number", minimum: 0 },
      waterproof: { type: "boolean" },
    },
  },
  options: {
    type: "object",
    additionalProperties: false,
    required: ["size"],
    properties: {
      size: { type: "string", enum: ["S", "M", "L"] },
    },
  },
  metadata: {
    material: {
      scope: "product",
      label: "Material",
      order: 0,
      isFilterable: true,
      isFacetable: true,
      isSearchable: true,
      isSortable: true,
    },
    weight: {
      scope: "product",
      label: "Weight",
      unit: "g",
      order: 1,
      isFilterable: true,
      isSortable: true,
    },
    size: {
      scope: "variant",
      label: "Size",
      order: 0,
      isFilterable: true,
      isFacetable: true,
      isSearchable: true,
      isSortable: true,
    },
  },
};

export function definitionToBuilderDraft(
  definition: Record<string, unknown>,
): { draft: SchemaBuilderDraft; issues: string[] } | { error: string } {
  const draft: SchemaBuilderDraft = { attributes: [], options: [] };
  const issues: string[] = [];

  const sections: Array<{
    name: "attributes" | "options";
    section: Record<string, unknown> | undefined;
    required: string[];
  }> = [
    { name: "attributes", section: definition.attributes as Record<string, unknown> | undefined, required: (definition.attributes as { required?: string[] } | undefined)?.required ?? [] },
    { name: "options", section: definition.options as Record<string, unknown> | undefined, required: (definition.options as { required?: string[] } | undefined)?.required ?? [] },
  ];

  for (const { name, section, required } of sections) {
    if (!section || typeof section !== "object") {
      return { error: `Missing "${name}" section.` };
    }
    const properties = section.properties as Record<string, unknown> | undefined;
    if (!properties) {
      return { error: `${name} section must define "properties".` };
    }
    for (const [key, rawSchema] of Object.entries(properties)) {
      if (!rawSchema || typeof rawSchema !== "object") {
        issues.push(`Field "${key}" in ${name} must be a JSON object.`);
        continue;
      }
      const schema = rawSchema as Record<string, unknown>;
      let type: BuilderFieldType | undefined;
      if (schema.type === "string") {
        if (schema.format === "date") type = "date";
        else if (schema.format === "date-time") type = "datetime";
        else type = "text";
      } else if (schema.type === "number") type = "number";
      else if (schema.type === "integer") type = "integer";
      else if (schema.type === "boolean") type = "boolean";
      else if (schema.enum) type = "choice";
      else type = undefined;

      if (!type) {
        issues.push(`Field "${key}" in ${name} uses unsupported type; cannot convert to builder.`);
        continue;
      }

      const field: BuilderField = {
        id: `${name}-${key}`,
        key,
        label: (schema.label as string) || humanizeKey(key),
        description: (schema.description as string) || "",
        type,
        required: required.includes(key),
        unit: (schema.unit as string) || "",
        min: schema.minimum !== undefined ? String(schema.minimum) : undefined,
        max: schema.maximum !== undefined ? String(schema.maximum) : undefined,
        choices:
          type === "choice"
            ? ((schema.enum as string[]) ?? []).join("\n")
            : undefined,
        isFilterable: Boolean((schema as { isFilterable?: unknown }).isFilterable),
        isFacetable: Boolean((schema as { isFacetable?: unknown }).isFacetable),
        isSearchable: Boolean((schema as { isSearchable?: unknown }).isSearchable),
        isSortable: Boolean((schema as { isSortable?: unknown }).isSortable),
      };
      draft[name].push(field);
    }
  }

  // apply metadata
  const metadata = (definition.metadata ?? {}) as Record<string, unknown>;
  for (const field of [...draft.attributes, ...draft.options]) {
    const meta = metadata[field.key];
    if (!meta || typeof meta !== "object") continue;
    const metaObj = meta as Record<string, unknown>;
    if (typeof metaObj.label === "string") field.label = metaObj.label;
    if (typeof metaObj.description === "string") field.description = metaObj.description;
    if (typeof metaObj.unit === "string") field.unit = metaObj.unit;
    if (typeof metaObj.isFilterable === "boolean") field.isFilterable = metaObj.isFilterable;
    if (typeof metaObj.isFacetable === "boolean") field.isFacetable = metaObj.isFacetable;
    if (typeof metaObj.isSearchable === "boolean") field.isSearchable = metaObj.isSearchable;
    if (typeof metaObj.isSortable === "boolean") field.isSortable = metaObj.isSortable;
  }

  return { draft, issues };
}
