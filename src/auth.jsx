import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api.js";

const Auth = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined while checking, null when logged out
  useEffect(() => { api("/auth/me").then(r => setUser(r.user), () => setUser(null)); }, []);
  const logout = async () => { await api("/auth/logout", { method: "POST" }); setUser(null); };
  return <Auth.Provider value={{ user, setUser, logout }}>{children}</Auth.Provider>;
}
export const useAuth = () => useContext(Auth);
