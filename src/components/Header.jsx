import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { useSaved } from "../saved.jsx";
import { useSite } from "../site.jsx";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";

// App gives this a new key on every page change, so the mobile menu closes and the search box refreshes
export default function Header() {
  const [open, setOpen] = useState(false);
  const { saved } = useSaved();
  const { user } = useAuth();
  const { shop, menu, call, sections } = useSite();
  const { pathname, search } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const here = to => (to === pathname || to === pathname + search ? "page" : undefined);

  const onSearch = e => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q").trim();
    if (q) navigate(`/products?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <div className="util"><div className="wrap">
        <div><Link to="/contact">{shop.area}</Link><span>{shop.hours}</span></div>
        <div>{sections.designer && <Link to="/design">Design your own</Link>}<Link to="/about">About us</Link><Link to="/contact">Contact</Link></div>
      </div></div>
      <header className="head">
        <div className="wrap bar">
          <button className="menu" aria-label="Menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}><Icon name="menu" /></button>
          <Brand />
          <form className="search" role="search" onSubmit={onSearch}>
            <input type="search" name="q" defaultValue={params.get("q") || ""} placeholder="Search wardrobes, desks, chairs" aria-label="Search furniture" required />
            <button aria-label="Search"><Icon name="search" /></button>
          </form>
          <div className="tools">
            <a className="t" href={call}><Icon name="phone" />{shop.phones[0]}</a>
            <Link to="/products?saved=1" aria-label={`Saved items, ${saved.length}`}><Icon name="heart" /><span className="t">Saved</span>{saved.length > 0 && <span>({saved.length})</span>}</Link>
            <Link to={user?.admin ? "/admin" : "/account"} aria-label={user ? "My account" : "Log in"}><Icon name="user" /><span className="t">{user?.admin ? "Admin" : user ? "Account" : "Log in"}</span></Link>
            <Link className="btn" to="/contact">Get a quote</Link>
          </div>
        </div>
        <nav className={open ? "nav open" : "nav"} id="nav" aria-label="Main"><div className="wrap">
          {menu.map(m => <Link key={m.id} to={m.to} aria-current={here(m.to)}>{m.name}</Link>)}
          <Link className="push" to="/about" aria-current={here("/about")}>About</Link>
          <Link to="/contact" aria-current={here("/contact")}>Contact</Link>
        </div></nav>
      </header>
    </>
  );
}
