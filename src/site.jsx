import { createContext, useContext, useMemo, useState } from "react";
import { CONTENT, PRODUCTS } from "../shared/defaults.js";
import { api } from "./api.js";

const Site = createContext(null);
const PATHS = { home: "/home-interiors", commercial: "/commercial" };

// Reads what the server put in the page, or asks for it, or falls back to the built-in text
export async function loadSite() {
  try {
    const inPage = document.getElementById("site-data");
    return inPage ? JSON.parse(inPage.textContent) : await api("/site");
  } catch { return { content: CONTENT, products: PRODUCTS }; }
}

const digits = phone => { const d = phone.replace(/\D/g, ""); return d.length === 10 ? `91${d}` : d; };
export const telLink = phone => `tel:+${digits(phone)}`;

function build({ content, products }) {
  const { shop, catalogue } = content;
  const rooms = { home: { name: catalogue.home, path: PATHS.home }, commercial: { name: catalogue.commercial, path: PATHS.commercial } };
  const catPath = c => `${rooms[c.room].path}?cat=${c.id}`;
  const menu = catalogue.categories.filter(c => !c.hidden).map(c => ({ ...c, to: catPath(c) }));
  const items = products.flatMap(p => { const c = menu.find(m => m.id === p.cat); return c ? [{ ...p, room: c.room, label: c.title, catTo: c.to }] : []; });
  const waLink = text => `https://wa.me/${digits(shop.whatsapp || shop.phones[0])}?text=${encodeURIComponent(text)}`;
  return {
    ...content, rooms, menu, items, waLink,
    call: telLink(shop.phones[0]),
    waHello: waLink(`Hello ${shop.name}, I have an enquiry.`),
    directions: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`,
    mapEmbed: `https://maps.google.com/maps?q=${encodeURIComponent(shop.address)}&z=15&output=embed`,
    // Takes from several categories in turn, so a row does not show only one kind
    mix(cats, count) {
      const groups = cats.map(c => items.filter(p => p.cat === c)), out = [], most = Math.max(0, ...groups.map(g => g.length));
      for (let i = 0; i < most; i++) for (const g of groups) if (g[i] && out.length < count) out.push(g[i]);
      return out;
    },
  };
}

export function SiteProvider({ start, children }) {
  const [data, setData] = useState(start);
  const site = useMemo(() => ({ ...build(data), refresh: () => api("/site").then(setData).catch(() => {}) }), [data]);
  return <Site.Provider value={site}>{children}</Site.Provider>;
}
export const useSite = () => useContext(Site);
