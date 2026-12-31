import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { calmMotion } from "../hooks.js";
import { useSite } from "../site.jsx";

// The slide changes when the progress line on the active tab finishes filling
export default function Hero() {
  const { hero: { slides }, sections } = useSite();
  const [at, setAt] = useState(0);
  const [stopped, setStopped] = useState(calmMotion);
  const [held, setHeld] = useState(false);
  const touch = useRef(0);
  const move = by => setAt(n => (n + by + slides.length) % slides.length);

  if (!slides.length) return null;
  return (
    <section className={stopped || held ? "hero hold" : "hero"} aria-label="Featured ranges" style={{ background: slides[at].bg }}
      onFocus={e => { if (e.target.matches(":focus-visible")) setHeld(true); }} onBlur={() => setHeld(false)}>
      <div className="hs"
        onTouchStart={e => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={e => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) move(d < 0 ? 1 : -1); }}>
        {slides.map((s, i) => {
          const Title = i ? "h2" : "h1";
          return (
            <article key={i} className={i === at ? "on" : ""}>
              <div className="tx">
                <Title className="t1">{s.title}</Title>
                <p>{s.text}</p>
                <div className="actions"><Link className="btn" to={s.to === "/design" && !sections.designer ? "/products" : s.to}>{s.cta}</Link><Link className="btn line" to="/contact">Get a quote</Link></div>
              </div>
              <div className="pic"><img src={s.img} alt="" /></div>
            </article>
          );
        })}
      </div>
      <div className="htabs"><div className="wrap">
        {slides.map((s, i) => (
          <button key={i} data-i={i} className={i === at ? "on" : ""} aria-current={i === at} onClick={() => setAt(i)}>
            <i onAnimationEnd={() => move(1)} />{s.tab}
          </button>
        ))}
        <button className="pp" onClick={() => setStopped(!stopped)}>{stopped ? "Play" : "Pause"}</button>
      </div></div>
    </section>
  );
}
