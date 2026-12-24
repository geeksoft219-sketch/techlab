"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export default function AuthProvider({ children }) {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem("tl_token")) { setMe(null); setLoading(false); return; }
    try { setMe(await api("/api/auth/me")); }
    catch (e) { if (e.status === 401) { localStorage.removeItem("tl_token"); setMe(null); } }
    setLoading(false);
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const sign = async (path, body) => {
    const d = await api(path, { method: "POST", body });
    localStorage.setItem("tl_token", d.token);
    await refresh();
  };
  const value = {
    me, user: me && me.user, subscription: me && me.subscription, limits: me && me.limits, loading, refresh,
    login: (b) => sign("/api/auth/login", b), register: (b) => sign("/api/auth/register", b),
    logout: () => { localStorage.removeItem("tl_token"); setMe(null); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
