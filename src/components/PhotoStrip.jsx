import { useRef } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../site.jsx";
import Icon from "./Icon.jsx";

export default function PhotoStrip() {
  const { items, home } = useSite(), shots = items.filter(p => p.strip);
  const strip = useRef(null);
  const slide = dir => strip.current.scrollBy({ left: dir * strip.current.clientWidth * 0.7, behavior: "smooth" });
  if (!shots.length) return null;
  return (
    <section className="section"><div className="wrap">
      <div className="top" style={{ alignItems: "center" }}>
        <h2>{home.stripTitle}</h2>
        <div className="arr">
          <button aria-label="Previous photos" onClick={() => slide(-1)}><Icon name="prev" /></button>
          <button aria-label="Next photos" onClick={() => slide(1)}><Icon name="next" /></button>
        </div>
      </div>
      <div className="strip" ref={strip} tabIndex={0} role="region" aria-label="Photos">
        {shots.map(p => <Link key={p.id} to={`/product/${p.id}`}><span><img src={p.img} alt="" loading="lazy" /></span><b>{p.name}</b></Link>)}
      </div>
    </div></section>
  );
}
