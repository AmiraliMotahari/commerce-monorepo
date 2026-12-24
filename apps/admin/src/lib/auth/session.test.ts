import { describe, expect, it } from "vitest";

import {
  createAdminSession,
  normalizeAdminSessionKey,
} from "./session";

describe("admin session helpers", () => {
  it("keeps the opaque backend session key", () => {
    expect(createAdminSession("session-key")).toEqual({
      sessionKey: "session-key",
    });
  });

  it("rejects missing and empty cookie values", () => {
    expect(normalizeAdminSessionKey(undefined)).toBeNull();
    expect(normalizeAdminSessionKey("")).toBeNull();
    expect(normalizeAdminSessionKey("session-key")).toBe("session-key");
  });
});
