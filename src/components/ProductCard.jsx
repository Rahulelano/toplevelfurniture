import { Link } from "react-router-dom";
import { useSaved } from "../saved.jsx";
import Icon from "./Icon.jsx";

export default function ProductCard({ item, order = 0 }) {
  const { saved, toggle } = useSaved();
  return (
    <article className={`card ${item.cat}`} style={{ "--n": order }}>
      <Link to={`/product/${item.id}`}>
        <span className="ph"><img src={item.img} alt="" loading="lazy" /></span>
        <b>{item.name}</b><small>{item.label}</small>
      </Link>
      <button className="heart" aria-pressed={saved.includes(item.id)} aria-label={`Save ${item.name}`} onClick={() => toggle(item.id)}><Icon name="heart" /></button>
    </article>
  );
}
