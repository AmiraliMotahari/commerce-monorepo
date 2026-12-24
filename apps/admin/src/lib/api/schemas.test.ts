import { describe, expect, it } from "vitest";

import {
  categoryCreateFormSchema,
  categorySchema,
  passwordChangeSchema,
  simpleProductSchema,
  structuredProductCreateFormSchema,
  structuredProductSchema,
  updateVariantFormSchema,
  variantSchema,
} from "./schemas";

const categoryId = "0f8fad5b-d9cb-469f-a165-70867728950e";

describe("categorySchema", () => {
  it("trims and accepts a name", () => {
    expect(categorySchema.parse({ name: "  Outerwear  " })).toEqual({
      name: "Outerwear",
    });
  });

  it("rejects blank and overlong names", () => {
    expect(categorySchema.safeParse({ name: "   " }).success).toBe(false);
    expect(categorySchema.safeParse({ name: "a".repeat(121) }).success).toBe(
      false,
    );
  });
});

describe("simpleProductSchema", () => {
  it("coerces numeric strings and normalizes an empty description", () => {
    const parsed = simpleProductSchema.parse({
      category_id: categoryId,
      name: "  Canvas tote  ",
      description: "",
      price: "12.50",
    });

    expect(parsed).toEqual({
      category_id: categoryId,
      name: "Canvas tote",
      description: null,
      price: 12.5,
    });
  });

  it("rejects invalid categories and prices", () => {
    expect(
      simpleProductSchema.safeParse({
        category_id: "not-a-uuid",
        name: "Tote",
        description: "",
        price: "10",
      }).success,
    ).toBe(false);

    expect(
      simpleProductSchema.safeParse({
        category_id: categoryId,
        name: "Tote",
        description: "",
        price: "0",
      }).success,
    ).toBe(false);

    expect(
      simpleProductSchema.safeParse({
        category_id: categoryId,
        name: "Tote",
        description: "",
        price: "",
      }).success,
    ).toBe(false);
  });
});

describe("variantSchema", () => {
  it("parses options JSON and coerces price and quantity", () => {
    expect(
      variantSchema.parse({
        sku: "TOTE-BLK",
        options: '{"color":"black"}',
        price: "19.99",
        quantity: "4",
      }),
    ).toEqual({
      sku: "TOTE-BLK",
      options: { color: "black" },
      price: 19.99,
      quantity: 4,
    });
  });

  it("rejects invalid SKUs, options, and quantities", () => {
    expect(
      variantSchema.safeParse({
        sku: "-bad sku",
        options: "{}",
        price: "10",
        quantity: "1",
      }).success,
    ).toBe(false);

    expect(
      variantSchema.safeParse({
        sku: "TOTE-BLK",
        options: "[1,2]",
        price: "10",
        quantity: "1",
      }).success,
    ).toBe(false);

    expect(
      variantSchema.safeParse({
        sku: "TOTE-BLK",
        options: "not json",
        price: "10",
        quantity: "1",
      }).success,
    ).toBe(false);

    expect(
      variantSchema.safeParse({
        sku: "TOTE-BLK",
        options: "{}",
        price: "10",
        quantity: "1.5",
      }).success,
    ).toBe(false);
  });
});

describe("structuredProductSchema", () => {
  const valid = {
    category_id: categoryId,
    name: "Structured shirt",
    description: "A shirt",
    attributes: '{"material":"cotton"}',
    variants: JSON.stringify([
      {
        sku: "SHIRT-M",
        options: '{"size":"M"}',
        price: "25",
        quantity: "3",
      },
    ]),
  };

  it("parses attributes and at least one variant", () => {
    const parsed = structuredProductSchema.parse(valid);
    expect(parsed.attributes).toEqual({ material: "cotton" });
    expect(parsed.variants).toHaveLength(1);
    expect(parsed.variants[0]).toMatchObject({
      sku: "SHIRT-M",
      options: { size: "M" },
      price: 25,
      quantity: 3,
    });
  });

  it("rejects non-object attributes and empty or malformed variants", () => {
    expect(
      structuredProductSchema.safeParse({
        ...valid,
        attributes: "[1]",
      }).success,
    ).toBe(false);

    expect(
      structuredProductSchema.safeParse({
        ...valid,
        variants: "[]",
      }).success,
    ).toBe(false);

    expect(
      structuredProductSchema.safeParse({
        ...valid,
        variants: "{bad json",
      }).success,
    ).toBe(false);

    expect(
      structuredProductSchema.safeParse({
        ...valid,
        variants: JSON.stringify([
          { sku: "BAD SKU", options: {}, price: "1", quantity: "1" },
        ]),
      }).success,
    ).toBe(false);
  });
});

describe("form schemas", () => {
  it("validates FormData through the underlying schema", () => {
    const formData = new FormData();
    formData.set("name", "  Outerwear  ");

    expect(categoryCreateFormSchema.parse(formData)).toEqual({
      name: "Outerwear",
    });
  });

  it("flattens nested variant validation failures to the variants field", () => {
    const formData = new FormData();
    formData.set("category_id", categoryId);
    formData.set("name", "Structured shirt");
    formData.set("description", "A shirt");
    formData.set("attributes", '{"material":"cotton"}');
    formData.set(
      "variants",
      JSON.stringify([
        { sku: "BAD SKU", options: "{}", price: "25", quantity: "3" },
      ]),
    );

    const parsed = structuredProductCreateFormSchema.safeParse(formData);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(
        parsed.error.issues.some(
          (issue) =>
            issue.path.length === 1 && issue.path[0] === "variants",
        ),
      ).toBe(true);
    }
  });

  it("converts the variant active checkbox value to a boolean", () => {
    const formData = new FormData();
    formData.set("productId", categoryId);
    formData.set("variantId", categoryId);
    formData.set("price", "19.99");
    formData.set("quantity", "2");
    formData.set("is_active", "off");

    expect(updateVariantFormSchema.parse(formData)).toEqual({
      productId: categoryId,
      variantId: categoryId,
      price: 19.99,
      quantity: 2,
      is_active: false,
    });
  });
});

describe("passwordChangeSchema", () => {
  it("requires a 12 character new password and matching confirmation", () => {
    const mismatch = passwordChangeSchema.safeParse({
      current_password: "current-password",
      new_password: "a-new-password-123",
      confirm_password: "different-password-123",
    });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.issues[0]?.path).toContain("confirm_password");
    }

    expect(
      passwordChangeSchema.safeParse({
        current_password: "current-password",
        new_password: "short",
        confirm_password: "short",
      }).success,
    ).toBe(false);

    expect(
      passwordChangeSchema.safeParse({
        current_password: "current-password",
        new_password: "a-new-password-123",
        confirm_password: "a-new-password-123",
      }).success,
    ).toBe(true);
  });
});
