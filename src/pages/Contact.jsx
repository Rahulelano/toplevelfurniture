import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { ShopInfo, ShopMap } from "../components/ShopInfo.jsx";
import { useTitle } from "../hooks.js";
import { useSite } from "../site.jsx";

const LABELS = [["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["need", "Looking for"], ["details", "Details"], ["design", "Design"]];

function EnquiryForm() {
  const { contact, shop, waLink } = useSite();
  const { user } = useAuth();
  const design = useLocation().state?.design || ""; // filled when coming from a product, the design tool or the saved list
  const [state, setState] = useState({}); // busy, error, sent
  const asWhatsApp = data => waLink([`Hello ${shop.name}, I have an enquiry.`, ...LABELS.filter(([k]) => data[k]).map(([k, l]) => `${l}: ${data[k]}`)].join("\n"));

  const onSubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, v.trim()]));
    setState({ busy: true });
    try { await api("/quotes", { method: "POST", body: data }); setState({ sent: data }); }
    catch (err) { setState({ error: err.message, link: asWhatsApp(data) }); }
  };

  if (state.sent) return (
    <div className="sentbox" role="status">
      <h2>Enquiry sent</h2>
      <p>{contact.thanks}</p>
      <div className="actions">{user && !user.admin && <Link className="btn" to="/account">See my enquiries</Link>}<a className="btn wa" href={asWhatsApp(state.sent)}>Also send on WhatsApp</a></div>
    </div>
  );
  return (
    <form id="enquiry" key={user?.email} onSubmit={onSubmit}>
      <h2>{contact.formTitle}</h2>
      {design && <div className="full chosen"><b>Your choice</b><p>{design}</p><input type="hidden" name="design" value={design} /></div>}
      <label>Your name<input name="name" required maxLength={80} autoComplete="name" defaultValue={user?.name} /></label>
      <label>Phone number<input name="phone" type="tel" required maxLength={25} autoComplete="tel" defaultValue={user?.phone} /></label>
      <label className="full">Email (optional)<input name="email" type="email" maxLength={120} autoComplete="email" defaultValue={user?.email} /></label>
      {!design && <label className="full">What do you need?<select name="need">{contact.needs.map((n, i) => <option key={i}>{n}</option>)}</select></label>}
      <label className="full">Size, colour and other details (optional)<textarea name="details" maxLength={2000} /></label>
      <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state.error && <p className="full err" role="alert">{state.error} <a className="link" href={state.link}>Send on WhatsApp instead</a></p>}
      <button className="btn" disabled={state.busy}>{state.busy ? "Sending" : "Send enquiry"}</button>
      {!user && <small><Link className="link" to="/account">Log in</Link> first if you want to follow your enquiry here.</small>}
    </form>
  );
}

export default function Contact() {
  const { contact, shop, waHello, directions } = useSite();
  useTitle(`Contact | ${shop.name}`);
  return (
    <div className="wrap">
      <section className="contact">
        <div>
          <h1>{contact.title}</h1>
          <p className="muted" style={{ marginTop: 12, fontSize: 18 }}>{contact.text}</p>
          <ShopInfo />
          <div className="actions"><a className="btn wa" href={waHello}>WhatsApp us</a><a className="btn line" href={directions}>Get directions</a></div>
        </div>
        <EnquiryForm />
      </section>
      <div className="map"><ShopMap /></div>
    </div>
  );
}
