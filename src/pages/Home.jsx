import { Link } from "react-router-dom";
import Designer from "../components/Designer.jsx";
import Explore from "../components/Explore.jsx";
import Hero from "../components/Hero.jsx";
import Icon from "../components/Icon.jsx";
import PhotoStrip from "../components/PhotoStrip.jsx";
import { ShopInfo, ShopMap } from "../components/ShopInfo.jsx";
import { useReveal, useTitle } from "../hooks.js";
import { useSite } from "../site.jsx";

const COLOURS = ["clay", "walnut", "olive", "teal", "honey"];
const tint = i => ({ "--c": `var(--${COLOURS[i % 5]})` });
const SERVICE_TINTS = [0, 2, 3, 1];
const Ticks = ({ items }) => <ul className="ticks">{items.filter(Boolean).map((t, i) => <li key={i}>{t}</li>)}</ul>;

// Each section can be switched on or off in the admin panel
export default function Home() {
  const { seo, sections: show, home, materials, menu, rooms, waHello, directions } = useSite();
  useTitle(seo.title);
  const root = useReveal();
  const mats = materials.items.filter(m => !m.hidden);
  const { complete, steps, bulk, faq } = home;
  return (
    <div ref={root}>
      {show.hero && <Hero />}

      {show.service && <section className="serv" aria-label="Our service"><div className="wrap">
        {home.service.map((s, i) => <div key={i} style={tint(SERVICE_TINTS[i % 4])}><Icon name={s.icon} /><p><b>{s.title}</b><span>{s.text}</span></p></div>)}
      </div></section>}

      {show.categories && <section className="section"><div className="wrap">
        <div className="top"><h2>{home.categoriesTitle}</h2><Link className="link" to="/products">View all</Link></div>
        <div className="cats" data-rv="kids">
          {menu.map((m, i) => <Link key={m.id} className={m.id === "chair" ? "chair" : undefined} to={m.to} style={tint(i)}><span>{m.img && <img src={m.img} alt="" loading="lazy" />}</span>{m.name}</Link>)}
        </div>
      </div></section>}

      {show.complete && <section className="feat"><div className="wrap">
        <div data-rv="">
          <h2>{complete.title}</h2>
          <p>{complete.text}</p>
          <Ticks items={complete.ticks} />
          <div className="actions"><Link className="btn" to={rooms.home.path}>See home interiors</Link><a className="btn line" href={waHello}>Talk to us</a></div>
        </div>
        <div className="duo" data-rv="kids">
          <img src={complete.img1} alt="" loading="lazy" />
          <div><img src={complete.img2} alt="" loading="lazy" /><img src={complete.img3} alt="" loading="lazy" /></div>
        </div>
      </div></section>}

      {show.explore && <Explore />}
      {show.designer && <Designer />}

      {show.materials && mats.length > 0 && <section className="section"><div className="wrap">
        <div className="top"><div><h2>{materials.title}</h2><p className="muted" style={{ marginTop: 8 }}>{materials.text}</p></div></div>
        <div className="mats" data-rv="kids">
          {mats.map((m, i) => (
            <div className="mat" key={i}>
              <div className="chip" aria-hidden="true">{m.colours.map((c, n) => <i key={n} style={{ "--c": c }} />)}</div>
              <div><h3>{m.title}</h3><p>{m.text}</p></div>
            </div>
          ))}
        </div>
      </div></section>}

      {show.steps && <section className="steps2"><div className="wrap">
        <h2>{steps.title}</h2>
        <ol data-rv="kids">{steps.items.map((s, i) => <li key={i}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        <Link className="btn" to="/contact">Start your order</Link>
      </div></section>}

      {show.bulk && <section className="section"><div className="wrap"><div className="bulk" data-rv="">
        <div className="pic"><img src={bulk.img} alt="" loading="lazy" /></div>
        <div className="tx">
          <h2>{bulk.title}</h2>
          <p>{bulk.text}</p>
          <Ticks items={bulk.ticks} />
          <div className="actions"><Link className="btn" to={rooms.commercial.path}>See commercial range</Link><Link className="btn line" to="/contact">Request a quote</Link></div>
        </div>
      </div></div></section>}

      {show.strip && <PhotoStrip />}

      {show.faq && <section className="section"><div className="wrap faq">
        <div><h2>{faq.title}</h2><p className="muted" style={{ margin: "10px 0 22px" }}>{faq.text}</p><a className="btn wa" href={waHello}>Ask on WhatsApp</a></div>
        <div>{faq.items.map((q, i) => <details key={i} open={i === 0}><summary>{q.title}</summary><p>{q.text}</p></details>)}</div>
      </div></section>}

      {show.visit && <section className="section"><div className="wrap"><div className="visit" data-rv="">
        <div><h2>{home.visitTitle}</h2><ShopInfo /><div className="actions"><a className="btn" href={directions}>Get directions</a></div></div>
        <ShopMap />
      </div></div></section>}
    </div>
  );
}
