import { describe, expect, it } from "vitest";

import {
  buildCatalogExample,
  fieldInputValues,
  parseCatalogSchema,
  parseJsonObjectText,
  serializeCatalogFields,
  summarizeCatalogValue,
} from "./catalog-schema";

const definition = {
  attributes: {
    type: "object",
    additionalProperties: false,
    required: ["material", "weight"],
    properties: {
      material: {
        type: "string",
        enum: ["cotton", "wool"],
        description: "Primary fabric",
      },
      weight: { type: "number", exclusiveMinimum: 0 },
      care: { type: "string", format: "date" },
      waterproof: { type: "boolean" },
    },
  },
  options: {
    type: "object",
    additionalProperties: false,
    required: ["size"],
    properties: {
      size: { type: "string", enum: ["S", "M", "L"] },
      giftWrap: { type: "boolean" },
    },
  },
  metadata: {
    material: {
      scope: "product",
      label: "Main material",
      order: 2,
      isRequired: true,
    },
    weight: { scope: "product", label: "Shipping weight", unit: "g", order: 1 },
    giftWrap: { scope: "variant", label: "Gift wrapping" },
  },
};

describe("parseCatalogSchema", () => {
  it("parses supported fields and applies metadata", () => {
    const schema = parseCatalogSchema(definition);

    expect(schema.attributes.supported).toBe(true);
    expect(schema.attributes.fields.map((field) => field.key)).toEqual([
      "weight",
      "material",
      "care",
      "waterproof",
    ]);
    expect(schema.attributes.fields[1]).toMatchObject({
      key: "material",
      label: "Main material",
      kind: "enum",
      required: true,
      description: "Primary fabric",
    });
    expect(schema.attributes.fields[0]).toMatchObject({
      key: "weight",
      label: "Shipping weight",
      unit: "g",
      kind: "number",
      required: true,
    });
    expect(schema.options.fields[0]).toMatchObject({
      key: "size",
      kind: "enum",
      required: true,
    });
  });

  it("falls back when a section contains nested fields", () => {
    const schema = parseCatalogSchema({
      ...definition,
      attributes: {
        type: "object",
        properties: {
          material: { type: "string" },
          dimensions: {
            type: "object",
            properties: { width: { type: "number" } },
          },
        },
      },
    });

    expect(schema.attributes.supported).toBe(false);
    expect(schema.attributes.fields).toEqual([]);
    expect(schema.attributes.reason).toContain("nested or conditional");
    expect(schema.options.supported).toBe(true);
  });

  it("allows an empty closed options schema", () => {
    const schema = parseCatalogSchema({
      ...definition,
      options: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
    });

    expect(schema.options).toEqual({ supported: true, fields: [] });
  });
});

describe("field serialization", () => {
  it("derives inputs from existing objects", () => {
    const schema = parseCatalogSchema(definition);
    expect(
      fieldInputValues(schema.attributes, {
        material: "cotton",
        weight: 250,
        waterproof: true,
        legacy: "kept",
      }),
    ).toEqual({
      weight: "250",
      material: "cotton",
      care: "",
      waterproof: "true",
    });
  });

  it("serializes values, skips optional blanks, and validates required fields", () => {
    const schema = parseCatalogSchema(definition);
    const result = serializeCatalogFields(
      schema.attributes,
      {
        material: "wool",
        weight: "450.5",
        care: "",
        waterproof: "false",
      },
      { legacy: "kept" },
    );

    expect(result.value).toEqual({
      legacy: "kept",
      weight: 450.5,
      material: "wool",
      waterproof: false,
    });
    expect(result.errors).toEqual({});

    const missing = serializeCatalogFields(schema.attributes, {
      material: "",
      weight: "",
    });
    expect(missing.errors).toEqual({
      weight: "Shipping weight is required.",
      material: "Main material is required.",
    });
  });

  it("reports number and option errors", () => {
    const schema = parseCatalogSchema(definition);
    expect(
      serializeCatalogFields(schema.attributes, {
        material: "silk",
        weight: "heavy",
      }).errors,
    ).toEqual({
      weight: "Shipping weight must be a number.",
      material: "Choose a valid option.",
    });
    expect(
      serializeCatalogFields(schema.attributes, {
        material: "cotton",
        weight: "0",
      }).errors,
    ).toEqual({
      weight: "Shipping weight must be greater than 0.",
    });
  });

  it("builds an example object and readable summaries", () => {
    const schema = parseCatalogSchema(definition);

    expect(buildCatalogExample(schema.options)).toEqual({
      size: "S",
      giftWrap: true,
    });
    expect(
      summarizeCatalogValue(schema.options, {
        size: "M",
        giftWrap: false,
        custom: "value",
      }),
    ).toEqual([
      { key: "size", label: "Size", displayValue: "M" },
      { key: "giftWrap", label: "Gift wrapping", displayValue: "No" },
      { key: "custom", label: "Custom", displayValue: "value" },
    ]);
  });

  it("parses only JSON objects", () => {
    expect(parseJsonObjectText('{"a":1}')).toEqual({ a: 1 });
    expect(parseJsonObjectText("[1,2]")).toBeNull();
    expect(parseJsonObjectText("not json")).toBeNull();
  });
});
