import { useEffect, useRef, useState } from "react";
import { api } from "../api.js";
import { useSite } from "../site.jsx";
import { Check, PhotoInput } from "./Fields.jsx";
import { useUnsaved } from "./unsaved.js";

const BLANK = { cat: "", name: "", text: "", img: "", hidden: false, strip: false };

export default function Products() {
  const { refresh, catalogue } = useSite(), cats = catalogue.categories;
  const [list, setList] = useState(null), [edit, setEdit] = useState(null), [q, setQ] = useState(""), [cat, setCat] = useState(""), [error, setError] = useState("");
  const load = () => api("/admin/products").then(setList, e => setError(e.message));
  useEffect(() => { load(); }, []);
  const changed = () => { setError(""); refresh(); return load(); };
  const flip = async p => { try { await api(`/admin/products/${p.id}`, { method: "PUT", body: { ...p, hidden: !p.hidden } }); await changed(); } catch (e) { setError(e.message); } };
  const name = id => cats.find(c => c.id === id)?.title || "No category";
  const shown = list?.filter(p => (!cat || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="top"><h1>Products</h1><button className="btn" onClick={() => setEdit(BLANK)}>Add product</button></div>
      <div className="filters">
        <input className="find" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" />
        <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{cats.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      {shown?.length === 0 && <p className="none">No products match this.</p>}
      <div className="prods">
        {shown?.map(p => (
          <article key={p.id} className={p.hidden ? "off" : ""}>
            <img src={p.img} alt="" loading="lazy" />
            <div><b>{p.name}</b><small>{name(p.cat)}</small></div>
            <Check label="Show" checked={!p.hidden} onChange={() => flip(p)} />
            <button className="btn line" onClick={() => setEdit(p)} aria-label={`Edit ${p.name}`}>Edit</button>
          </article>
        ))}
      </div>
      {edit && <Editor key={edit.id} start={edit} cats={cats} onClose={() => setEdit(null)} onDone={async () => { await changed(); setEdit(null); }} />}
    </>
  );
}

function Editor({ start, cats, onClose, onDone }) {
  const box = useRef(null), [p, setP] = useState(start), [state, setState] = useState({});
  const changed = JSON.stringify(p) !== JSON.stringify(start), { ask } = useUnsaved(changed);
  useEffect(() => { box.current.showModal(); }, []);
  const set = (k, v) => setP(x => ({ ...x, [k]: v }));
  const close = e => { e?.preventDefault(); if (ask()) onClose(); };
  const run = async call => { setState({ busy: true }); try { await call(); await onDone(); } catch (e) { setState({ error: e.message }); } };
  const save = e => { e.preventDefault(); run(() => api(p.id ? `/admin/products/${p.id}` : "/admin/products", { method: p.id ? "PUT" : "POST", body: p })); };
  const remove = () => window.confirm(`Delete ${start.name}? This cannot be undone. To take it off the website for now, untick “Show on website”.`) && run(() => api(`/admin/products/${p.id}`, { method: "DELETE" }));
  return (
    <dialog ref={box} onCancel={close} aria-label={p.id ? "Edit product" : "Add product"}>
      <form onSubmit={save}>
        <h2>{p.id ? "Edit product" : "Add product"}</h2>
        <PhotoInput label="Photo" value={p.img} onChange={v => set("img", v)} />
        <div className="f"><label>Name<input required maxLength={100} value={p.name} onChange={e => set("name", e.target.value)} /></label></div>
        <div className="f"><label>Category<select required value={p.cat} onChange={e => set("cat", e.target.value)}><option value="">Choose</option>{cats.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label></div>
        <div className="f"><label>Short description<textarea rows={3} maxLength={600} value={p.text} onChange={e => set("text", e.target.value)} /></label></div>
        <Check label="Show on website" checked={!p.hidden} onChange={v => set("hidden", !v)} />
        <Check label="Also show in the home page photo strip" checked={p.strip} onChange={v => set("strip", v)} />
        {state.error && <p className="err" role="alert">{state.error}</p>}
        <div className="actions"><button className="btn" disabled={state.busy}>{state.busy ? "Saving" : "Save product"}</button><button type="button" className="btn line" onClick={close}>Cancel</button>{p.id && <button type="button" className="btn line danger" onClick={remove} disabled={state.busy}>Delete</button>}</div>
      </form>
    </dialog>
  );
}
