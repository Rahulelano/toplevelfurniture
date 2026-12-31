import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { TYPES } from "../designer/types.js";
import { useTitle } from "../hooks.js";
import { useSaved } from "../saved.jsx";
import { useSite } from "../site.jsx";
import NotFound from "./NotFound.jsx";

const READY = ["chair", "steel"]; // sold as ready models, not made to size

export default function Product() {
  const { id } = useParams(), { items } = useSite();
  const item = items.find(p => p.id === id);
  return item ? <Details item={item} /> : <NotFound />;
}

function Details({ item }) {
  const { shop, sections, rooms, items, product, waLink, call } = useSite();
  const { saved, toggle } = useSaved();
  const isSaved = saved.includes(item.id), room = rooms[item.room];
  useTitle(`${item.name} | ${shop.name}`);
  const others = items.filter(p => p.id !== item.id);
  const more = [...others.filter(p => p.cat === item.cat), ...others.filter(p => p.room === item.room && p.cat !== item.cat)].slice(0, 4);

  return (
    <>
      <div className="wrap">
        <nav className="crumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to={room.path}>{room.name}</Link><span>/</span><Link to={item.catTo}>{item.label}</Link></nav>
        <div className="prod">
          <div className={`ph ${item.cat === "chair" ? "chair" : ""}`}><img src={item.img} alt={item.name} /></div>
          <div className="tx">
            <h1>{item.name}</h1>
            <p>{item.text}</p>
            <ul>{(READY.includes(item.cat) ? product.readyDetails : product.details).map((d, i) => <li key={i}><b>{d.title}</b><span>{d.text}</span></li>)}</ul>
            <div className="actions">
              <Link className="btn" to="/contact" state={{ design: `${item.name} (${item.label})\n${window.location.origin}/product/${item.id}` }}>Get a quote</Link>
              <a className="btn wa" href={waLink(`Hello ${shop.name}, I would like a quote for: ${item.name} (${item.label}).\n${window.location.origin}/product/${item.id}`)}>WhatsApp</a>
              <a className="btn line" href={call}>Call {shop.phones[0]}</a>
            </div>
            <div className="actions">
              {sections.designer && TYPES.some(t => t.id === item.cat) && <Link className="btn line save" to={`/design?type=${item.cat}`}>Design your own version</Link>}
              <button className="btn line save" aria-pressed={isSaved} onClick={() => toggle(item.id)}><Icon name="heart" />{isSaved ? "Saved" : "Save for later"}</button>
            </div>
          </div>
        </div>
      </div>
      {more.length > 0 && <section className="section"><div className="wrap"><div className="top"><h2>You may also like</h2></div><div className="grid">{more.map(p => <ProductCard key={p.id} item={p} />)}</div></div></section>}
    </>
  );
}
