import type { Address } from "@/lib/store/types";

export type SavedAddress = Address & { id: string; label?: string; isDefault?: boolean };

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
  emailVerified: boolean;
  createdAt: string;
  addresses?: SavedAddress[];
};

export type AuthSession = {
  user: AuthUser;
  token: string;
  expiresAt: string;
};

export type AuthResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type Credentials = { email: string; password: string };

/**
 * Auth adapter. The dummy implementation is in-memory; swap `dummyAuth`
 * for a real provider (OAuth/API/session) without changing call sites.
 */
export interface AuthAdapter {
  login(credentials: Credentials): Promise<AuthResult<AuthSession>>;
  signup(input: { email: string; password: string; name?: string }): Promise<AuthResult<AuthSession>>;
  logout(): Promise<AuthResult>;
  forgotPassword(email: string): Promise<AuthResult<{ resetToken?: string }>>;
  resetPassword(input: { token: string; password: string }): Promise<AuthResult>;
  verifyEmail(token: string): Promise<AuthResult>;
  getSession(): Promise<AuthSession | null>;
  listAddresses(): Promise<SavedAddress[]>;
  addAddress(input: Omit<SavedAddress, "id">): Promise<SavedAddress>;
  updateAddress(id: string, input: Partial<Omit<SavedAddress, "id">>): Promise<SavedAddress | null>;
  removeAddress(id: string): Promise<void>;
  setDefaultAddress(id: string): Promise<void>;
}
