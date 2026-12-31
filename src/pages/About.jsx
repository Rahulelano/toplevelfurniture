import { Link } from "react-router-dom";
import { useTitle } from "../hooks.js";
import { useSite } from "../site.jsx";

export default function About() {
  const { about, shop } = useSite();
  useTitle(`About us | ${shop.name}`);
  return (
    <div className="wrap">
      <section className="two">
        <div>
          <h1>{about.title}</h1>
          <p className="lead">{about.lead}</p>
          <div className="actions"><Link className="btn" to="/products">Browse furniture</Link><Link className="btn line" to="/contact">Visit us</Link></div>
        </div>
        <div className="pic"><img src={about.img} alt="" /></div>
      </section>
      <section className="section"><h2>{about.stepsTitle}</h2><ol className="steps">{about.steps.map((s, i) => <li key={i}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol></section>
      <section className="section two" style={{ paddingTop: "var(--gap)" }}>
        <div className="pic"><img src={about.valuesImg} alt="" loading="lazy" /></div>
        <div><h2>{about.valuesTitle}</h2><div className="vals" style={{ gridTemplateColumns: "1fr", gap: 20 }}>{about.values.map((v, i) => <div key={i}><h3>{v.title}</h3><p>{v.text}</p></div>)}</div></div>
      </section>
    </div>
  );
}
