import { useEffect, useState } from "react";
import { api } from "../api.js";
import { Check } from "./Fields.jsx";
import { useUnsaved } from "./unsaved.js";

export default function Mail() {
  const [saved, setSaved] = useState(null), [v, setV] = useState(null), [msg, setMsg] = useState({});
  const start = s => { setSaved(s); setV({ active: s.active, user: s.user, to: s.to, password: "" }); };
  useEffect(() => { api("/admin/mail").then(start, e => setMsg({ text: e.message, bad: true })); }, []);
  const changed = Boolean(v && (v.active !== saved.active || v.user !== saved.user || v.to !== saved.to || v.password));
  useUnsaved(changed);
  const set = (k, x) => { setV({ ...v, [k]: x }); setMsg({}); };
  const run = async (text, call) => { setMsg({ busy: true, text }); try { setMsg({ text: await call() }); } catch (e) { setMsg({ text: e.message, bad: true }); } };
  const save = e => { e.preventDefault(); run("Checking with Gmail", async () => { const s = await api("/admin/mail", { method: "PUT", body: v }); start(s); return s.active ? "Saved. Gmail accepted it, and notifications are on." : "Saved. Notifications are off."; }); };
  return (
    <>
      <h1>Email notifications</h1>
      <p className="muted">Get an email each time someone sends an enquiry.</p>
      {saved?.lastError && <p className="err">The last notification could not be sent. {saved.lastError}</p>}
      {v && <form className="editor" onSubmit={save}>
        <div className="f"><label>Gmail address that sends the email<input type="email" value={v.user} onChange={e => set("user", e.target.value)} autoComplete="off" /></label></div>
        <div className="f"><label>Gmail app password<input type="password" value={v.password} onChange={e => set("password", e.target.value)} autoComplete="new-password" placeholder={saved.hasPassword ? "Saved. Type here only to change it" : "16 letters"} /></label><small>This is not your normal Gmail password. Turn on 2-Step Verification in your Google account, then create one at <a className="link" href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer">Google app passwords</a>.</small></div>
        <div className="f"><label>Send notifications to<input type="email" value={v.to} onChange={e => set("to", e.target.value)} placeholder="Leave empty to use the same Gmail" autoComplete="off" /></label></div>
        <Check label="Turn on email notifications" checked={v.active} onChange={x => set("active", x)} />
        <div className="savebar">
          <button className="btn" disabled={msg.busy || !changed}>Save</button>
          {saved.active && !changed && <button type="button" className="btn line" disabled={msg.busy} onClick={() => run("Sending", async () => { await api("/admin/mail/test", { method: "POST" }); return "Test email sent. Check your inbox."; })}>Send a test email</button>}
          <span role="status" className={msg.bad ? "err" : ""}>{msg.text}</span>
        </div>
      </form>}
    </>
  );
}
