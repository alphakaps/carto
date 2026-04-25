"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { api, User } from "./api";

interface AuthState {
  user: User | null; accessToken: string | null; loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]               = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    const t = localStorage.getItem("accessToken");
    const u = localStorage.getItem("user");
    if (t && u) { setAccessToken(t); setUser(JSON.parse(u)); }
    setLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const data = await api.login(email, password);
    if (data.user.role !== "admin") throw new Error("Admin access required");
    localStorage.setItem("accessToken",  data.accessToken);
    localStorage.setItem("refreshToken", data.refreshToken);
    localStorage.setItem("user",         JSON.stringify(data.user));
    setAccessToken(data.accessToken);
    setUser(data.user);
  }

  async function logout() {
    const rt = localStorage.getItem("refreshToken");
    if (rt) await api.logout(rt).catch(() => {});
    localStorage.clear();
    setUser(null); setAccessToken(null);
  }

  return <Ctx.Provider value={{ user, accessToken, loading, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
