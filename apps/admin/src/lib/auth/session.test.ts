import { afterEach, describe, expect, it } from "vitest";

import {
  createAdminSession,
  sealAdminSession,
  unsealAdminSession,
} from "./session";

const originalSecret = process.env.ADMIN_SESSION_SECRET;

afterEach(() => {
  if (originalSecret === undefined) {
    delete process.env.ADMIN_SESSION_SECRET;
  } else {
    process.env.ADMIN_SESSION_SECRET = originalSecret;
  }
});

const user = {
  id: "0f8fad5b-d9cb-469f-a165-70867728950e",
  email: "admin@example.com",
  name: "Store Admin",
  role: "admin" as const,
};

describe("admin session tokens", () => {
  it("round-trips the admin user and backend cookie jar", async () => {
    const session = createAdminSession(user, {
      "__Host-StudioShopAPI.Session": "session-value",
      "__Host-StudioShopAPI.Csrf": "csrf-value",
    });

    const token = await sealAdminSession(session);
    expect(token.split(".")).toHaveLength(5);

    const restored = await unsealAdminSession(token);
    expect(restored).toEqual(session);
  });

  it("rejects tampered, expired, and differently-keyed tokens", async () => {
    const session = createAdminSession(user, {
      "__Host-StudioShopAPI.Session": "session-value",
    });
    const token = await sealAdminSession(session);

    const tampered = `${token.slice(0, -2)}xx`;
    expect(await unsealAdminSession(tampered)).toBeNull();

    const expired = await sealAdminSession({
      ...session,
      expiresAt: Date.now() - 1_000,
    });
    expect(await unsealAdminSession(expired)).toBeNull();

    process.env.ADMIN_SESSION_SECRET = "a-different-session-secret-value-123";
    expect(await unsealAdminSession(token)).toBeNull();
  });
});
