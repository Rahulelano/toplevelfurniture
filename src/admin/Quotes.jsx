import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api.js";
import { telLink, useSite } from "../site.jsx";
import { useUnsaved } from "./unsaved.js";

const when = d => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export default function Quotes() {
  const [data, setData] = useState(null), [status, setStatus] = useState(""), [q, setQ] = useState(""), [open, setOpen] = useState(null), [error, setError] = useState("");
  const latest = useRef(0), { ask } = useUnsaved();
  const load = useCallback(() => {
    const n = ++latest.current;
    return api(`/admin/quotes?${new URLSearchParams({ status, q })}`).then(d => { if (n === latest.current) { setData(d); setError(""); } }, e => setError(e.message));
  }, [status, q]);
  useEffect(() => { const t = setTimeout(load, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);
  const total = data && Object.values(data.counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <h1>Client enquiries</h1>
      <div className="pills">
        <button aria-pressed={!status} onClick={() => ask() && setStatus("")}>All {total ?? ""}</button>
        {data?.statuses.map(s => <button key={s} aria-pressed={s === status} onClick={() => ask() && setStatus(s)}>{s} {data.counts[s] || 0}</button>)}
      </div>
      <input className="find" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, phone or product" aria-label="Search enquiries" />
      {error && <p className="err" role="alert">{error}</p>}
      {data?.quotes.length === 0 && <p className="none">{total ? "No enquiry matches this." : "No enquiries yet. When someone fills in the form on the website, it shows here."}</p>}
      <div className="rows">
        {data?.quotes.map(x => (
          <article key={x.id} className="quote">
            <button className="row" aria-expanded={open === x.id} onClick={() => ask() && setOpen(open === x.id ? null : x.id)}>
              <span><b>{x.name}</b><small>{x.phone}</small></span><span className="what">{x.need || x.design.split("\n")[0]}</span><small>{when(x.createdAt)}</small><span className={`tag ${x.status}`}>{x.status}</span>
            </button>
            {open === x.id && <Detail quote={x} statuses={data.statuses} onSaved={load} onGone={() => { setOpen(null); load(); }} />}
          </article>
        ))}
      </div>
      {data?.quotes.length === 300 && <p className="muted">Showing the newest 300. Use search to find older ones.</p>}
    </>
  );
}

function Detail({ quote: x, statuses, onSaved, onGone }) {
  const { shop } = useSite();
  const start = { status: x.status, price: x.price, note: x.note };
  const [v, setV] = useState(start), [msg, setMsg] = useState({});
  const changed = JSON.stringify(v) !== JSON.stringify(start);
  useUnsaved(changed);
  const set = (k, val) => { setV({ ...v, [k]: val }); setMsg({}); };
  const save = async e => {
    e.preventDefault();
    try { await api(`/admin/quotes/${x.id}`, { method: "PATCH", body: v }); await onSaved(); setMsg({ text: "Saved" }); } catch (err) { setMsg({ text: err.message, bad: true }); }
  };
  const remove = async () => {
    if (!window.confirm(`Delete the enquiry from ${x.name}? This cannot be undone.`)) return;
    try { await api(`/admin/quotes/${x.id}`, { method: "DELETE" }); onGone(); } catch (err) { setMsg({ text: err.message, bad: true }); }
  };
  const chat = telLink(x.phone).slice(5);
  return (
    <div className="detail">
      <dl>
        {[["Looking for", x.need], ["Design", x.design], ["Details", x.details], ["Email", x.email]].filter(([, t]) => t).map(([k, t]) => <div key={k}><dt>{k}</dt><dd>{t}</dd></div>)}
        <div className="actions"><a className="btn line" href={telLink(x.phone)}>Call</a><a className="btn wa" target="_blank" rel="noreferrer" href={`https://wa.me/${chat}?text=${encodeURIComponent(`Hello ${x.name}, this is ${shop.name} about your enquiry.`)}`}>WhatsApp</a>{x.email && <a className="btn line" href={`mailto:${x.email}`}>Email</a>}</div>
      </dl>
      <form onSubmit={save}>
        <div className="f"><label>Status<select value={v.status} onChange={e => set("status", e.target.value)}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label></div>
        <div className="f"><label>Quoted price<input value={v.price} maxLength={60} placeholder="Example: ₹45,000" onChange={e => set("price", e.target.value)} /></label><small>A customer who was logged in when sending sees this in their account.</small></div>
        <div className="f"><label>Private note<textarea rows={3} maxLength={2000} value={v.note} onChange={e => set("note", e.target.value)} /></label><small>Only you can see this.</small></div>
        <div className="actions"><button className="btn" disabled={!changed}>Save</button><button type="button" className="btn line danger" onClick={remove}>Delete</button><span role="status" className={msg.bad ? "err" : ""}>{msg.text}</span></div>
      </form>
    </div>
  );
}
