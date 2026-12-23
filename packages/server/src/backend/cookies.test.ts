import { describe, expect, it } from "vitest";

import {
  CSRF_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  mergeSetCookie,
  serializeCookies,
} from "./cookies";

describe("mergeSetCookie", () => {
  it("stores managed cookies and ignores unrelated cookies", () => {
    const jar = mergeSetCookie({}, [
      `${SESSION_COOKIE_NAME}=session-1; Path=/; Secure; HttpOnly; SameSite=Strict`,
      `${CSRF_COOKIE_NAME}=csrf-1; Path=/; Secure`,
      "theme=dark; Path=/",
    ]);

    expect(jar).toEqual({
      [SESSION_COOKIE_NAME]: "session-1",
      [CSRF_COOKIE_NAME]: "csrf-1",
    });
  });

  it("removes managed cookies cleared by value, max-age, or expires", () => {
    const initial = {
      [SESSION_COOKIE_NAME]: "session-1",
      [CSRF_COOKIE_NAME]: "csrf-1",
    };

    expect(
      mergeSetCookie(initial, `${CSRF_COOKIE_NAME}=; Path=/; Secure`),
    ).toEqual({ [SESSION_COOKIE_NAME]: "session-1" });

    expect(
      mergeSetCookie(
        initial,
        `${SESSION_COOKIE_NAME}=session-2; Path=/; Max-Age=0`,
      ),
    ).toEqual({ [CSRF_COOKIE_NAME]: "csrf-1" });

    expect(
      mergeSetCookie(
        initial,
        `${SESSION_COOKIE_NAME}=session-3; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT`,
      ),
    ).toEqual({ [CSRF_COOKIE_NAME]: "csrf-1" });

    expect(
      mergeSetCookie(
        initial,
        `${SESSION_COOKIE_NAME}=session-4; Path=/; Max-Age=3600`,
      ),
    ).toEqual({
      [SESSION_COOKIE_NAME]: "session-4",
      [CSRF_COOKIE_NAME]: "csrf-1",
    });
  });

  it("preserves unrelated jar entries", () => {
    const jar = mergeSetCookie({ other: "keep" }, undefined);
    expect(jar).toEqual({ other: "keep" });
  });
});

describe("serializeCookies", () => {
  it("serializes only managed cookie values", () => {
    const header = serializeCookies({
      [SESSION_COOKIE_NAME]: "session-1",
      [CSRF_COOKIE_NAME]: "csrf-1",
      other: "ignored",
      empty: "",
    });

    expect(header).toContain(`${SESSION_COOKIE_NAME}=session-1`);
    expect(header).toContain(`${CSRF_COOKIE_NAME}=csrf-1`);
    expect(header).not.toContain("other=");
    expect(header).not.toContain("empty=");
  });
});
