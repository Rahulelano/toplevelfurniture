import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { useSite } from "../site.jsx";
import { Check, Fields } from "./Fields.jsx";
import { PAGES, PARTS } from "./schema.js";
import { useUnsaved } from "./unsaved.js";

function Editor({ part, saved, onSaved }) {
  const { refresh } = useSite(), { title, hint, fields } = PARTS[part];
  const [value, setValue] = useState(saved), [state, setState] = useState({});
  const changed = JSON.stringify(value) !== JSON.stringify(saved);
  useUnsaved(changed);
  const save = async e => {
    e.preventDefault(); setState({ busy: true });
    try {
      const kept = await api(`/admin/content/${part}`, { method: "PUT", body: { value } });
      setValue(kept); onSaved(part, kept); refresh(); setState({ done: true });
    } catch (err) { setState({ error: err.message }); }
  };
  return (
    <form className="editor" onSubmit={save}>
      <h2>{title}</h2>{hint && <p className="muted">{hint}</p>}
      <Fields fields={fields} value={value} onChange={v => { setValue(v); setState({}); }} />
      <div className="savebar">
        <button className="btn" disabled={state.busy || !changed}>{state.busy ? "Saving" : "Save changes"}</button>
        {changed && <button type="button" className="btn line" onClick={() => { setValue(saved); setState({}); }}>Undo</button>}
        <span role="status" className={state.error ? "err" : ""}>{state.error || (changed ? "Not saved yet" : state.done ? "Saved. The website is updated." : "")}</span>
      </div>
    </form>
  );
}

function useContent() {
  const [content, setContent] = useState(null), [error, setError] = useState("");
  useEffect(() => { api("/admin/content").then(setContent, e => setError(e.message)); }, []);
  return { content, error, update: (part, v) => setContent(c => ({ ...c, [part]: v })) };
}

export function Pages() {
  const { content, error, update } = useContent();
  const [params, setParams] = useSearchParams();
  const part = PAGES.includes(params.get("part")) ? params.get("part") : "sections";
  const { ask } = useUnsaved();
  return (
    <>
      <h1>Pages</h1>
      <div className="pills">{PAGES.map(p => <button key={p} aria-pressed={p === part} onClick={() => ask() && setParams({ part: p })}>{PARTS[p].title.replace("Show or hide home page sections", "Show or hide").replace("Google title and description", "Google")}</button>)}</div>
      {error && <p className="err">{error}</p>}
      {content && <Editor key={part} part={part} saved={content[part]} onSaved={update} />}
    </>
  );
}

// One editor with its own page, plus the matching home page switch where there is one
export function Single({ part, section }) {
  const { content, error, update } = useContent();
  const { refresh } = useSite();
  const [problem, setProblem] = useState("");
  const flip = async on => {
    setProblem("");
    try { update("sections", await api("/admin/content/sections", { method: "PUT", body: { value: { ...content.sections, [section]: on } } })); refresh(); } catch (e) { setProblem(e.message); }
  };
  return (
    <>
      <h1>{PARTS[part].title}</h1>
      {(error || problem) && <p className="err" role="alert">{error || problem}</p>}
      {content && section && <div className="switch"><Check label="Show this section on the home page" checked={content.sections[section]} onChange={flip} /><small>Changes at once</small></div>}
      {content && <Editor part={part} saved={content[part]} onSaved={update} />}
    </>
  );
}
