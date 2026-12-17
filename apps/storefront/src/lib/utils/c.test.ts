import { describe, expect, it } from "vitest";

import { asArray, createUrl } from "./c";

describe("createUrl", () => {
  it("returns the pathname when params are empty", () => {
    expect(createUrl("/products", new URLSearchParams())).toBe("/products");
  });

  it("appends the serialized query string", () => {
    expect(
      createUrl("/products", new URLSearchParams({ sort: "price-asc" })),
    ).toBe("/products?sort=price-asc");
  });
});

describe("asArray", () => {
  it("normalizes undefined and scalar values", () => {
    expect(asArray(undefined)).toEqual([]);
    expect(asArray("a")).toEqual(["a"]);
  });

  it("returns array values unchanged", () => {
    expect(asArray(["a", "b"])).toEqual(["a", "b"]);
  });
});
