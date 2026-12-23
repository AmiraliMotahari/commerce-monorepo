import { describe, expect, it } from "vitest";

import { detectImageType, toUint8Array } from "./images";

describe("detectImageType", () => {
  it("recognizes PNG, JPEG, GIF, and WebP signatures", () => {
    expect(
      detectImageType(
        new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      ),
    ).toBe("image/png");

    expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(
      "image/jpeg",
    );

    expect(
      detectImageType(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])),
    ).toBe("image/gif");

    expect(
      detectImageType(
        new Uint8Array([
          0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42,
          0x50,
        ]),
      ),
    ).toBe("image/webp");
  });

  it("rejects unknown, empty, and SVG payloads", () => {
    expect(detectImageType(new Uint8Array())).toBeUndefined();
    expect(
      detectImageType(new TextEncoder().encode("<svg></svg>")),
    ).toBeUndefined();
    expect(detectImageType(new Uint8Array([1, 2, 3, 4]))).toBeUndefined();
  });
});

describe("toUint8Array", () => {
  it("normalizes ArrayBuffer and typed array views", () => {
    const buffer = new Uint8Array([1, 2, 3, 4]).buffer;
    expect(Array.from(toUint8Array(buffer))).toEqual([1, 2, 3, 4]);

    const view = new Uint8Array(buffer, 1, 2);
    expect(Array.from(toUint8Array(view))).toEqual([2, 3]);
  });
});
