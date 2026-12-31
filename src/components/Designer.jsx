import { useState } from "react";
import { Link } from "react-router-dom";
import { CONTENT } from "../../shared/defaults.js";
import { Openings } from "../designer/Opening.jsx";
import { DRAW, opens } from "../designer/drawings.jsx";
import { TYPES } from "../designer/types.js";
import { useSite } from "../site.jsx";

const STARTS = Object.fromEntries(TYPES.map(t => [t.id, t.start]));
const isLight = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 10 > 150; };

// Design any product: pick the type, change the options, ask for a quote
export default function Designer({ startWith = "wardrobe", heading: Heading = "h2" }) {
  const { shop, materials, home, waLink } = useSite();
  const [id, setId] = useState(() => (STARTS[startWith] ? startWith : "wardrobe"));
  const [designs, setDesigns] = useState(STARTS); // each product keeps its own choices
  const [size, setSize] = useState("");
  const [doors, setDoors] = useState({ open: false, turn: 0 });

  const type = TYPES.find(t => t.id === id), design = designs[id];
  const shown = materials[type.finishes].filter(f => !f.hidden && /^#[0-9a-f]{6}$/i.test(f.colour));
  const finishes = shown.length ? shown : CONTENT.materials[type.finishes];
  const finish = finishes.find(f => f.name === design.finish) || finishes[0];
  const options = type.options.filter(([, , , only]) => !only || only === design.style);
  const set = (key, value) => setDesigns(d => ({ ...d, [id]: { ...d[id], [key]: value } }));

  const summary = [
    [type.finishLabel, finish.name],
    ...options.map(([key, label, choices]) => [label, choices.find(([v]) => v === design[key])[1]]),
  ].map(([k, v]) => `${k}: ${v}`);
  const lines = [`Product: ${type.name}`, ...summary, ...(size.trim() ? [`Size: ${size.trim()}`] : [])].join("\n");

  return (
    <section className="plan"><div className="wrap">
      <Heading className="planh">{home.designer.title}</Heading>
      <p className="muted">{home.designer.text}</p>
      <div className="pills" role="group" aria-label="Choose a product">
        {TYPES.map(t => <button key={t.id} aria-pressed={t.id === id} onClick={() => { setId(t.id); setDoors(d => ({ open: false, turn: d.turn + 1 })); }}>{t.name}</button>)}
      </div>
      <div className="planner">
        <div className="stage">
          <svg viewBox="0 0 720 640" role="img" aria-label={`${type.name}. ${summary.join(", ")}`}>
            <defs><filter id="grain" x="0" y="0" width="1" height="1">
              <feTurbulence type="fractalNoise" baseFrequency=".075 .0035" numOctaves="4" seed="7" />
              <feColorMatrix values="0 0 0 0 .16  0 0 0 0 .08  0 0 0 0 .04  2.6 0 0 0 -.95" />
            </filter></defs>
            <rect width="720" height="640" fill="#dcd9d5" /><rect y="556" width="720" height="84" fill="#b9aea3" /><rect y="545" width="720" height="11" fill="#f3f1ef" />
            <Openings.Provider value={doors}><g key={id} className="piece">{DRAW[id]({ ...finish, handle: isLight(finish.colour) ? "#5b4d42" : "#eee" }, design)}</g></Openings.Provider>
          </svg>
          {opens(id, design) && <div className="openbar"><button type="button" className="btn line" onClick={() => setDoors(d => ({ open: !d.open, turn: d.turn + 1 }))}>{doors.open ? "Close all" : "Open all"}</button><span>Tap a door or drawer to open it</span></div>}
        </div>
        <div>
          <fieldset className="opt"><legend>{type.finishLabel}</legend><div className="sw">
            {finishes.map(f => <label key={f.name}><input type="radio" name={`${id}-finish`} checked={f === finish} onChange={() => set("finish", f.name)} /><i style={{ "--c": f.colour }} />{f.name}</label>)}
          </div></fieldset>
          <div className="opts">
            {options.map(([key, label, choices]) => (
              <fieldset className="opt" key={key}><legend>{label}</legend><div className="seg">
                {choices.map(([value, text]) => <label key={text}><input type="radio" name={`${id}-${key}`} checked={design[key] === value} onChange={() => set(key, value)} /><span>{text}</span></label>)}
              </div></fieldset>
            ))}
          </div>
          <label className="sizebox">Size, if you know it (optional)<input value={size} maxLength={80} onChange={e => setSize(e.target.value)} placeholder="Example: 8 ft wide, 7 ft high" /></label>
          <div className="actions" style={{ margin: "24px 0 12px" }}>
            <Link className="btn" to="/contact" state={{ design: lines }}>Get a quote for this</Link>
            <a className="btn wa" href={waLink(`Hello ${shop.name}, I designed this on your website and would like a quote.\n${lines}`)}>Send on WhatsApp</a>
          </div>
          <p className="muted">{home.designer.note}</p>
        </div>
      </div>
    </div></section>
  );
}
