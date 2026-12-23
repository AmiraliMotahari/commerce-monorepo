import { describe, expect, it } from "vitest";

import {
  buildQueryString,
  parseOptionalText,
  parsePageNumber,
  parseUuidParam,
  parseVersionParam,
} from "./search-params";

describe("search param parsing", () => {
  it("accepts only positive whole pages and versions", () => {
    expect(parsePageNumber("3")).toBe(3);
    expect(parsePageNumber("0")).toBe(1);
    expect(parsePageNumber("-2")).toBe(1);
    expect(parsePageNumber("2.5")).toBe(1);
    expect(parsePageNumber(undefined)).toBe(1);
    expect(parsePageNumber(["4", "5"])).toBe(4);

    expect(parseVersionParam("2")).toBe(2);
    expect(parseVersionParam("0")).toBeUndefined();
    expect(parseVersionParam("abc")).toBeUndefined();
    expect(parseVersionParam(undefined)).toBeUndefined();
  });

  it("sanitizes text and UUID values", () => {
    expect(parseOptionalText("  linen jacket  ", 100)).toBe("linen jacket");
    expect(parseOptionalText("", 100)).toBeUndefined();
    expect(parseOptionalText("abcdef", 3)).toBe("abc");

    const uuid = "0f8fad5b-d9cb-469f-a165-70867728950e";
    expect(parseUuidParam(uuid)).toBe(uuid);
    expect(parseUuidParam("not-a-uuid")).toBeUndefined();
    expect(parseUuidParam(undefined)).toBeUndefined();
  });
});

describe("buildQueryString", () => {
  it("omits empty values and encodes entries", () => {
    expect(
      buildQueryString({
        q: "linen jacket",
        category: undefined,
        page: 2,
        empty: "",
        nothing: null,
      }),
    ).toBe("?q=linen+jacket&page=2");

    expect(buildQueryString({})).toBe("");
  });
});
