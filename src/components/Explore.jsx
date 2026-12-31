import { useState } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../site.jsx";
import ProductCard from "./ProductCard.jsx";

export default function Explore() {
  const { menu, rooms, items, mix, home } = useSite();
  const [at, setAt] = useState(0);
  const ranges = [
    { name: rooms.home.name, cats: menu.filter(m => m.room === "home").map(m => m.id), to: rooms.home.path },
    ...menu.filter(m => m.room === "commercial").map(m => ({ name: m.name, cats: [m.id], to: m.to })),
  ].filter(r => items.some(p => r.cats.includes(p.cat)));
  const range = ranges[at] || ranges[0];
  if (!range) return null;
  return (
    <section className="section"><div className="wrap">
      <h2>{home.exploreTitle}</h2>
      <div className="bar2">
        <div className="pills" role="group" aria-label="Choose a range">
          {ranges.map((r, i) => <button key={r.to} aria-pressed={r === range} onClick={() => setAt(i)}>{r.name}</button>)}
        </div>
        <Link className="link" to={range.to}>View all</Link>
      </div>
      <div className="grid swap" key={range.to}>{mix(range.cats, 8).map((p, i) => <ProductCard key={p.id} item={p} order={i} />)}</div>
    </div></section>
  );
}
