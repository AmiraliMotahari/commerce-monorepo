import type { AuthAdapter, AuthResult, AuthSession, AuthUser, SavedAddress } from "./types";

type StoredUser = AuthUser & {
  password: string;
  verifyToken?: string;
  resetToken?: string;
};

const users = new Map<string, StoredUser>();
let session: AuthSession | null = null;
let idCounter = 1;

const SESSION_KEY = "dummy-auth-session";
const persist = (s: AuthSession | null) => {
  if (typeof window === "undefined") return;
  if (s) window.localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else window.localStorage.removeItem(SESSION_KEY);
};

const token = () =>
  `tok_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
const ok = <T>(data: T): AuthResult<T> => ({ ok: true, data });
const fail = (error: string): AuthResult<never> => ({ ok: false, error });

function makeSession(user: StoredUser): AuthSession {
  const publicUser: AuthUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
    addresses: user.addresses ?? [],
  };
  return {
    user: publicUser,
    token: token(),
    expiresAt: new Date(Date.now() + 864e5).toISOString(),
  };
}

/**
 * Dummy, in-memory auth. No network, no persistence, no real security.
 * Replace with a real AuthAdapter implementation later; call sites are stable.
 */
function currentUser(): StoredUser | undefined {
  return session?.user as StoredUser | undefined;
}

function syncSession(u: StoredUser) {
  if (session) {
    session = { ...session, user: makeSession(u).user };
    persist(session);
  }
  // keep in-memory login store in sync when present
  users.set(u.email.toLowerCase(), u);
}

export const dummyAuth: AuthAdapter = {
  async login({ email, password }) {
    const user = users.get(email.trim().toLowerCase());
    if (!user || user.password !== password)
      return fail("Invalid email or password.");
    session = makeSession(user);
    persist(session);
    return ok(session);
  },

  async signup({ email, password, name }) {
    const key = email.trim().toLowerCase();
    if (!email.includes("@")) return fail("Enter a valid email address.");
    if (password.length < 8)
      return fail("Password must be at least 8 characters.");
    if (users.has(key))
      return fail("An account with this email already exists.");
    const user: StoredUser = {
      id: `user-${idCounter++}`,
      email: key,
      name,
      emailVerified: false,
      createdAt: new Date().toISOString(),
      password,
      verifyToken: token(),
    };
    users.set(key, user);
    session = makeSession(user);
    persist(session);
    return ok(session);
  },

  async logout() {
    session = null;
    persist(null);
    return ok(undefined);
  },

  async forgotPassword(email) {
    const user = users.get(email.trim().toLowerCase());
    // never reveal whether an email is registered
    if (!user) return ok({});
    user.resetToken = token();
    // no email is sent in dummy mode; return token for local testing
    return ok({ resetToken: user.resetToken });
  },

  async resetPassword({ token: resetToken, password }) {
    const user = [...users.values()].find((u) => u.resetToken === resetToken);
    if (!user) return fail("Invalid or expired reset link.");
    if (password.length < 8)
      return fail("Password must be at least 8 characters.");
    user.password = password;
    user.resetToken = undefined;
    return ok(undefined);
  },

  async verifyEmail(verifyToken) {
    const user = [...users.values()].find((u) => u.verifyToken === verifyToken);
    if (!user) return fail("Invalid or expired verification link.");
    user.emailVerified = true;
    user.verifyToken = undefined;
    return ok(undefined);
  },

  async listAddresses() {
    const u = currentUser();
    return u?.addresses ?? [];
  },

  async addAddress(input: Omit<SavedAddress, "id">) {
    const u = currentUser();
    if (!u) throw new Error("Not authenticated");
    const address: SavedAddress = { ...input, id: `addr-${Date.now()}` };
    u.addresses = u.addresses ?? [];
    if (address.isDefault || u.addresses.length === 0) {
      u.addresses.forEach((a) => (a.isDefault = false));
      address.isDefault = true;
    }
    u.addresses.push(address);
    syncSession(u);
    return address;
  },

  async updateAddress(id: string, input: Partial<Omit<SavedAddress, "id">>) {
    const u = currentUser();
    const existing = u?.addresses?.find((a) => a.id === id);
    if (!u || !existing) return null;
    Object.assign(existing, input);
    if (input.isDefault) u.addresses!.forEach((a) => (a.isDefault = a.id === id));
    syncSession(u);
    return existing;
  },

  async removeAddress(id: string) {
    const u = currentUser();
    if (!u?.addresses) return;
    const wasDefault = u.addresses.find((a) => a.id === id)?.isDefault;
    u.addresses = u.addresses.filter((a) => a.id !== id);
    if (wasDefault && u.addresses[0]) u.addresses[0].isDefault = true;
    syncSession(u);
  },

  async setDefaultAddress(id: string) {
    const u = currentUser();
    if (!u?.addresses) return;
    u.addresses.forEach((a) => (a.isDefault = a.id === id));
    syncSession(u);
  },

  async getSession() {
    if (session) return session;
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) {
        try {
          session = JSON.parse(raw) as AuthSession;
          return session;
        } catch {
          window.localStorage.removeItem(SESSION_KEY);
        }
      }
    }
    return session;
  },
};
