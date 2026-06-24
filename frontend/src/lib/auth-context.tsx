import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

type AuthUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  avatar_url: string | null;
};

type AuthState = {
  user: AuthUser | null;
  isLoading: boolean;
  token: string | null;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  user: null,
  isLoading: true,
  token: null,
  logout: () => {},
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

  const fetchUser = useCallback(async (t: string) => {
    try {
      const res = await fetch(`${API_BASE}/trpc/auth.me?input=%7B%7D`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${t}`,
        },
      });
      if (!res.ok) throw new Error("Auth failed");
      const json = await res.json();
      const data = json?.result?.data;
      if (data) {
        setUser(data);
        setIsLoading(false);
        return;
      }
      throw new Error("No user data");
    } catch {
      localStorage.removeItem("auth_token");
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    const t = localStorage.getItem("auth_token");
    if (!t) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    await fetchUser(t);
  }, [fetchUser]);

  useEffect(() => {
    if (token) {
      fetchUser(token);
    } else {
      setIsLoading(false);
    }
  }, [token, fetchUser]);

  const logout = useCallback(() => {
    localStorage.removeItem("auth_token");
    setUser(null);
    window.location.href = "/";
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, token, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
