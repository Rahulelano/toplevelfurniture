import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { useTitle } from "../hooks.js";
import { useSaved } from "../saved.jsx";
import { useSite } from "../site.jsx";

// One page for a room, a category, search results and the saved list
export default function Catalogue({ room }) {
  const [params] = useSearchParams();
  const { saved } = useSaved();
  const { shop, rooms, items, menu, catalogue, waLink } = useSite();
  const q = (params.get("q") || "").trim(), cat = params.get("cat"), onlySaved = params.has("saved");
  const category = menu.find(m => m.id === cat && (!room || m.room === room));

  let list = items.filter(p => !room || p.room === room);
  let title = room ? rooms[room].name : catalogue.all;
  let text = catalogue.text;
  if (onlySaved) {
    list = items.filter(p => saved.includes(p.id)); title = "Saved items";
    text = "Send us this list and we will reply with a quote.";
  } else if (q) {
    const words = q.toLowerCase().split(/\s+/).map(w => (w.length > 3 ? w.replace(/s$/, "") : w));
    list = items.filter(p => { const all = `${p.name} ${p.text} ${p.label} ${rooms[p.room].name}`.toLowerCase(); return words.every(w => all.includes(w)); });
    title = `Results for “${q}”`;
  } else if (category) {
    list = list.filter(p => p.cat === cat); title = category.title;
  }
  useTitle(`${title} | ${shop.name}`);
  const names = list.map(p => `- ${p.name}`).join("\n");

  return (
    <div className="wrap shop">
      <aside className="side" aria-label="Categories">
        {Object.entries(rooms).flatMap(([r, { name }]) => [
          <h2 key={r}>{name}</h2>,
          <div key={`${r}-list`}>
            {menu.filter(m => m.room === r).map(m => <Link key={m.id} to={m.to} aria-current={m.id === cat ? "page" : undefined}>{m.title}<span>{items.filter(p => p.cat === m.id).length}</span></Link>)}
          </div>,
        ])}
      </aside>
      <div>
        <div className="shophead"><h1>{title}</h1>{list.length > 0 && <p>{list.length} {list.length === 1 ? "design" : "designs"}. {text}</p>}</div>
        {onlySaved && list.length > 0 && (
          <div className="actions" style={{ marginTop: 22 }}>
            <Link className="btn" to="/contact" state={{ design: names }}>Get a quote for this list</Link>
            <a className="btn wa" href={waLink(`Hello ${shop.name}, I would like a quote for:\n${names}`)}>Send list on WhatsApp</a>
          </div>
        )}
        {list.length > 0 ? (
          <div className="grid">{list.map(p => <ProductCard key={p.id} item={p} />)}</div>
        ) : (
          <div className="empty">
            <h2>{onlySaved ? "Nothing saved yet" : q ? "No match found" : "New designs are coming here"}</h2>
            <p>{onlySaved ? "Tap the heart on any design to keep it here." : q ? "Try a word like wardrobe, kitchen, desk or chair, or ask us directly. We also make custom pieces." : "Ask us directly for this range. We also make custom pieces."}</p>
            <div className="actions"><Link className="btn" to="/products">See all furniture</Link><a className="btn line" href={waLink(`Hello ${shop.name}, I am looking for ${q || (category ? title : "furniture")}.`)}>Ask on WhatsApp</a></div>
          </div>
        )}
      </div>
    </div>
  );
}
