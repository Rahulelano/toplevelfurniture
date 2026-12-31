import { createContext, useContext, useEffect, useState } from "react";
import { useSite } from "./site.jsx";

const KEY = "tlf-saved";
const Saved = createContext(null);
const load = () => {
  try { const ids = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(ids) ? ids : []; } catch { return []; }
};

// The saved list lives only in the visitor's own browser
export function SavedProvider({ children }) {
  const { items } = useSite();
  const [ids, setIds] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* storage blocked */ } }, [ids]);
  const toggle = id => setIds(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  const saved = ids.filter(id => items.some(p => p.id === id)); // skips designs that are no longer shown
  return <Saved.Provider value={{ saved, toggle }}>{children}</Saved.Provider>;
}
export const useSaved = () => useContext(Saved);
