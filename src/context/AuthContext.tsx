"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { detectTenantHost } from "@/lib/tenant";
import type {
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "@/types/auth.types";
import type { UserRole } from "@/types/common.types";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const getDashboardPathByRole = (
  role: UserRole,
  options?: { isTenant?: boolean }
): string => {
  const isTenant = options?.isTenant ?? detectTenantHost().isTenant;

  if (isTenant) {
    switch (role) {
      case "instructor":
      case "admin":
        return "/studio";
      case "moderator":
      case "support":
        return "/desk";
      case "student":
      default:
        return "/portal";
    }
  }

  switch (role) {
    case "admin":
      return "/admin";
    case "instructor":
      return "/dashboard";
    case "moderator":
    case "support":
      return "/desk";
    case "student":
    default:
      return "/portal";
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const res = await api.get<{ user: AuthUser }>("/auth/me");
      const currentUser = res.data?.user ?? null;
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const res = await api.post<{ user: AuthUser }>("/auth/login", payload);
    if (!res.data?.user) {
      throw new Error("Login response missing user data");
    }
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const res = await api.post<{ user: AuthUser }>("/auth/register", payload);
      if (!res.data?.user) {
        throw new Error("Registration response missing user data");
      }
      setUser(res.data.user);
      return res.data.user;
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await Promise.allSettled([api.post("/auth/logout"), authClient.signOut()]);
      toast.success("Signed out successfully.");
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isLoading, login, register, logout, refreshUser }),
    [user, isLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
};
