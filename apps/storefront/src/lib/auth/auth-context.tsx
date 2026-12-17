"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { dummyAuth } from "./dummy-auth";
import type { AuthAdapter, AuthSession } from "./types";

const AuthContext = createContext<{
  session: AuthSession | null;
  ready: boolean;
  adapter: AuthAdapter;
  refresh: () => Promise<void>;
  setSession: (s: AuthSession | null) => void;
} | null>(null);

export function AuthProvider({ children, adapter = dummyAuth }: { children: React.ReactNode; adapter?: AuthAdapter }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    setSession(await adapter.getSession());
    setReady(true);
  }, [adapter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ session, ready, adapter, refresh, setSession }), [session, ready, adapter, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
