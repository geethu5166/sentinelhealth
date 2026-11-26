import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { UserInfo } from "../lib/api/types";
import { apiFetch, getApiMode, getApiToken, setApiToken } from "../lib/api/client";
import { rememberSampleSession, SAMPLE_PROFILES, sampleProfileForSession } from "../lib/api/sampleData";

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginAsDemoUser: (role: string, email: string, displayName?: string) => Promise<void>;
  logout: () => void;
  dataMode: "live" | "sample" | "unknown";
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  loginAsDemoUser: async () => {},
  logout: () => {},
  dataMode: "unknown",
});

function newSampleSessionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `sample-session-${crypto.randomUUID()}`;
  }
  return `sample-session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dataMode, setDataMode] = useState<"live" | "sample" | "unknown">(getApiMode());

  const fetchProfile = useCallback(async () => {
    const token = getApiToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    // Opaque sample sessions never hit a predictable Bearer token
    if (token.startsWith("sample-session-")) {
      const local = sampleProfileForSession(token);
      setUser(local);
      setDataMode("sample");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const profile = await apiFetch<UserInfo>("/me");
      setUser(profile);
      setDataMode(getApiMode());
    } catch {
      const local = sampleProfileForSession(token);
      if (local) {
        setUser(local);
        setDataMode("sample");
      } else {
        setApiToken(null);
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const loginAsDemoUser = async (role: string, email: string) => {
    const known = SAMPLE_PROFILES[email];
    if (!known) {
      throw new Error("Unknown operator identity");
    }

    // Probe live API with a short-lived demo token; fall back to opaque sample session.
    const liveToken = `demo-token-${email.split("@")[0]}-${role}`;
    let liveOk = false;
    try {
      const probe = await fetch("/api/v1/me", {
        headers: { Authorization: `Bearer ${liveToken}`, Accept: "application/json" },
      });
      const ct = probe.headers.get("content-type") || "";
      liveOk = probe.ok && ct.includes("application/json");
    } catch {
      liveOk = false;
    }

    if (liveOk) {
      setApiToken(liveToken);
      setUser({ ...known, current_role: role });
      setDataMode("live");
      setIsLoading(false);
      await fetchProfile();
      return;
    }

    const sessionId = newSampleSessionId();
    rememberSampleSession(sessionId, email);
    setApiToken(sessionId);
    setUser({ ...known, current_role: role });
    setDataMode("sample");
    setIsLoading(false);
  };

  const logout = () => {
    setApiToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        loginAsDemoUser,
        logout,
        dataMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
