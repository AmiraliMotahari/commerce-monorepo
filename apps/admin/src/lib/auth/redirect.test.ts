import { describe, expect, it } from "vitest";

import { safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it("keeps internal paths with their query string", () => {
    expect(safeNextPath("/products?category=abc")).toBe(
      "/products?category=abc",
    );
    expect(safeNextPath("/orders/123")).toBe("/orders/123");
  });

  it("falls back to the overview for missing and unsafe values", () => {
    expect(safeNextPath(null)).toBe("/");
    expect(safeNextPath("https://evil.example")).toBe("/");
    expect(safeNextPath("//evil.example")).toBe("/");
    expect(safeNextPath("/\\evil.example")).toBe("/");
    expect(safeNextPath("/login")).toBe("/");
    expect(safeNextPath("/login?expired=1")).toBe("/");
  });
});
