import { useId, useState } from "react";
import { api } from "../api.js";
import Icon from "../components/Icon.jsx";
import { useSite } from "../site.jsx";

// Makes phone photos smaller before upload, so pages stay fast
async function shrink(file) {
  let bitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error("This photo type is not supported. Please use a JPG or PNG photo."); }
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  const c = canvas.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, canvas.width, canvas.height); c.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise(done => canvas.toBlob(done, "image/jpeg", 0.85));
}

export function PhotoInput({ label, value, onChange }) {
  const [state, setState] = useState({});
  const pick = async e => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    setState({ busy: true });
    try { onChange((await api("/admin/images", { file: await shrink(file) })).url); setState({}); } catch (err) { setState({ error: err.message }); }
  };
  return (
    <div className="f"><span>{label}</span>
      <div className="photo">{value ? <img src={value} alt="" /> : <i>No photo</i>}
        <label className="btn line">{state.busy ? "Uploading" : value ? "Change photo" : "Add photo"}<input type="file" accept="image/*" aria-label={label} onChange={pick} disabled={state.busy} /></label>
      </div>
      {state.error && <p className="err" role="alert">{state.error}</p>}
    </div>
  );
}

export const Check = ({ label, checked, onChange }) => <label className="check"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />{label}</label>;
const swap = (a, i, j) => { const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; return b; };

function ListField({ field, value, onChange }) {
  const [open, setOpen] = useState(-1);
  const set = (i, v) => onChange(value.map((x, n) => (n === i ? v : x)));
  return (
    <fieldset className="list"><legend>{field.label}</legend>
      {value.map((item, i) => {
        const name = item.title || item.name || item.tab || `New ${field.one}`, swatch = item.colour || item.colours?.[0];
        return (
          <div className="item" key={i}>
            <div className="itemhead">
              <button type="button" className="open" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{item.img && <img src={item.img} alt="" />}{swatch && <i style={{ background: swatch }} />}<b>{name}</b>{item.hidden && <small>Hidden</small>}</button>
              <button type="button" aria-label={`Move ${name} up`} disabled={!i} onClick={() => { onChange(swap(value, i, i - 1)); setOpen(-1); }}>↑</button>
              <button type="button" aria-label={`Move ${name} down`} disabled={i === value.length - 1} onClick={() => { onChange(swap(value, i, i + 1)); setOpen(-1); }}>↓</button>
              <button type="button" aria-label={`Remove ${name}`} onClick={() => { onChange(value.filter((_, n) => n !== i)); setOpen(-1); }}>Remove</button>
            </div>
            {open === i && <div className="itembody"><Fields fields={field.fields} value={item} onChange={v => set(i, v)} /></div>}
          </div>
        );
      })}
      <button type="button" className="btn line" onClick={() => { onChange([...value, field.blank]); setOpen(value.length); }}>Add {field.one}</button>
    </fieldset>
  );
}

function Field({ field, value, onChange }) {
  const id = useId(), site = useSite();
  const wrap = control => <div className="f"><label htmlFor={id}>{field.label}</label>{control}</div>;
  const select = options => wrap(<select id={id} value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>);
  switch (field.type) {
    case "line": return wrap(<input id={id} value={value} onChange={e => onChange(e.target.value)} />);
    case "area": return wrap(<textarea id={id} rows={3} value={value} onChange={e => onChange(e.target.value)} />);
    case "lines": return wrap(<><textarea id={id} rows={Math.min(10, value.length + 1)} value={value.join("\n")} onChange={e => onChange(e.target.value.split("\n"))} /><small>One on each line</small></>);
    case "photo": return <PhotoInput label={field.label} value={value} onChange={onChange} />;
    case "colour": return wrap(<input id={id} type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#999999"} onChange={e => onChange(e.target.value)} />);
    case "colours": return (
      <div className="f"><span>{field.label}</span><div className="colours">
        {value.map((c, i) => <span key={i}><input type="color" aria-label={`Colour ${i + 1}`} value={c} onChange={e => onChange(value.map((x, n) => (n === i ? e.target.value : x)))} />{value.length > 1 && <button type="button" aria-label={`Remove colour ${i + 1}`} onClick={() => onChange(value.filter((_, n) => n !== i))}>×</button>}</span>)}
        {value.length < 8 && <button type="button" className="btn line" onClick={() => onChange([...value, "#c48a50"])}>Add colour</button>}
      </div></div>);
    case "yes": return <Check label={field.label} checked={value} onChange={onChange} />;
    case "show": return <Check label={field.label} checked={!value} onChange={v => onChange(!v)} />;
    case "room": return select([["home", site.rooms.home.name], ["commercial", site.rooms.commercial.name]]);
    case "page": {
      const pages = [["/products", "All products"], ["/home-interiors", site.rooms.home.name], ["/commercial", site.rooms.commercial.name], ...site.menu.map(m => [m.to, m.title]), ["/design", "Design your own"], ["/about", "About"], ["/contact", "Contact"]];
      return select(pages.some(([v]) => v === value) ? pages : [[value, value], ...pages]);
    }
    case "icon": return <div className="f"><span>{field.label}</span><div className="icons">{["badge", "ruler", "factory", "truck", "clock", "phone", "pin", "heart"].map(n => <button type="button" key={n} aria-label={n} aria-pressed={n === value} onClick={() => onChange(n)}><Icon name={n} /></button>)}</div></div>;
    case "list": return <ListField field={field} value={value} onChange={onChange} />;
    case "group": return <fieldset className="group"><legend>{field.label}</legend><Fields fields={field.fields} value={value} onChange={onChange} /></fieldset>;
  }
}

export function Fields({ fields, value, onChange }) {
  return fields.map(f => <Field key={f.k} field={f} value={value[f.k]} onChange={v => onChange({ ...value, [f.k]: v })} />);
}
