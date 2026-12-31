import { Link } from "react-router-dom";
import { telLink, useSite } from "../site.jsx";
import Brand from "./Brand.jsx";

export default function Footer() {
  const { shop, menu, rooms, call, waHello, sections } = useSite();
  const links = room => menu.filter(m => m.room === room).map(m => <Link key={m.id} to={m.to}>{m.name}</Link>);
  return (
    <>
      <footer className="foot"><div className="wrap cols">
        <div><Brand /><p>{shop.footerText}</p></div>
        <div><h2>{rooms.home.name}</h2>{links("home")}</div>
        <div><h2>{rooms.commercial.name}</h2>{links("commercial")}{sections.designer && <Link to="/design">Design your own</Link>}<Link to="/about">About us</Link><Link to="/contact">Contact</Link></div>
        <div><h2>Visit us</h2><p>{shop.address}</p>{shop.phones.map(p => <a key={p} href={telLink(p)}>+91 {p}</a>)}{shop.email && <a href={`mailto:${shop.email}`}>{shop.email}</a>}<a href={waHello}>WhatsApp us</a><p>{shop.hours}</p></div>
      </div>{shop.footerExtra && <p className="wrap footextra">{shop.footerExtra}</p>}</footer>
      <div className="dock"><a className="btn line" href={call}>Call</a><a className="btn wa" href={waHello}>WhatsApp</a></div>
    </>
  );
}
