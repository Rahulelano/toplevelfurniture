import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import Brand from "../components/Brand.jsx";
import { useTitle } from "../hooks.js";
import { Pages, Single } from "./Content.jsx";
import Customers from "./Customers.jsx";
import Mail from "./Mail.jsx";
import Products from "./Products.jsx";
import Quotes from "./Quotes.jsx";
import { useUnsaved } from "./unsaved.js";
import "./admin.css";

const LINKS = [["enquiries", "Enquiries"], ["products", "Products"], ["pages", "Pages"], ["materials", "Materials and colours"], ["shop", "Shop details and footer"], ["email", "Email notifications"], ["customers", "Customers"]];

export default function Admin() {
  const { user, logout } = useAuth(), { ask } = useUnsaved();
  useTitle("Admin");
  if (user === undefined) return null;
  if (!user?.admin) return <Gate user={user} />;
  const guard = e => { if (!ask()) e.preventDefault(); };
  return (
    <div className="adm">
      <aside>
        <Brand />
        <nav aria-label="Admin">{LINKS.map(([to, name]) => <NavLink key={to} to={`/admin/${to}`} onClick={guard}>{name}</NavLink>)}</nav>
        <div className="out"><Link to="/" onClick={guard}>View website</Link><button onClick={() => ask() && logout()}>Log out</button></div>
      </aside>
      <main>
        <Routes>
          <Route path="/admin/enquiries" element={<Quotes />} />
          <Route path="/admin/products" element={<Products />} />
          <Route path="/admin/pages" element={<Pages />} />
          <Route path="/admin/materials" element={<Single key="m" part="materials" section="materials" />} />
          <Route path="/admin/shop" element={<Single key="s" part="shop" />} />
          <Route path="/admin/email" element={<Mail />} />
          <Route path="/admin/customers" element={<Customers />} />
          <Route path="*" element={<Navigate to="/admin/enquiries" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function Gate({ user }) {
  const { setUser, logout } = useAuth();
  const [setup, setSetup] = useState(false), [first, setFirst] = useState(false), [state, setState] = useState({});
  useEffect(() => { api("/auth/setup").then(r => { setFirst(r.needed); setSetup(r.needed); }, e => setState({ error: e.message })); }, []);
  const submit = async e => {
    e.preventDefault(); setState({ busy: true });
    try { setUser((await api(setup ? "/auth/setup" : "/auth/login", { method: "POST", body: Object.fromEntries(new FormData(e.currentTarget)) })).user); }
    catch (err) { setState({ error: err.message }); }
  };
  if (user) return <div className="gate"><div className="authbox"><Brand /><h1>This account is not an admin</h1><button className="btn" onClick={logout}>Log out and use another</button><Link className="link" to="/account">Go to my account</Link></div></div>;
  return (
    <div className="gate"><form className="authbox" key={setup} onSubmit={submit}>
      <Brand />
      <h1>{setup ? (first ? "Create the admin login" : "Reset the admin password") : "Admin log in"}</h1>
      {setup && <><p className="muted">The setup code is in the server's .env file, next to SETUP_CODE.</p><label>Setup code<input name="code" type="password" required autoComplete="off" /></label></>}
      <label>Email<input name="email" type="email" required autoComplete="username" /></label>
      <label>{setup ? "New password, 8 characters or more" : "Password"}<input name="password" type="password" required minLength={setup ? 8 : undefined} autoComplete={setup ? "new-password" : "current-password"} /></label>
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn" disabled={state.busy}>{setup ? "Save and log in" : "Log in"}</button>
      <div className="swaps">{!first && <button type="button" className="link" onClick={() => { setSetup(!setup); setState({}); }}>{setup ? "Back to log in" : "Forgot password"}</button>}<Link className="link" to="/">View website</Link></div>
    </form></div>
  );
}
