import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { useTitle } from "../hooks.js";
import { useSite } from "../site.jsx";

const day = d => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Account() {
  const { user } = useAuth(), { shop } = useSite();
  useTitle(`${user ? "My account" : "Log in"} | ${shop.name}`);
  if (user === undefined) return <div className="wrap acct" />;
  return <div className="wrap acct">{user ? <Dashboard /> : <LogIn />}</div>;
}

const VIEWS = {
  login: { title: "Log in", button: "Log in", path: "/auth/login" },
  signup: { title: "Create your account", button: "Create account", path: "/auth/signup" },
  forgot: { title: "Reset your password", button: "Email me a code", path: "/auth/forgot" },
  reset: { title: "Enter the code we emailed", button: "Save new password", path: "/auth/reset" },
};

function LogIn() {
  const { setUser } = useAuth();
  const [view, setView] = useState("login"), [email, setEmail] = useState(""), [state, setState] = useState({});
  const go = v => { setView(v); setState({}); };
  const v = VIEWS[view];
  const onSubmit = async e => {
    e.preventDefault();
    const body = { email, ...Object.fromEntries(new FormData(e.currentTarget)) };
    setState({ busy: true });
    try {
      const r = await api(v.path, { method: "POST", body });
      if (r.user) setUser(r.user); else go("reset");
    } catch (err) { setState({ error: err.message }); }
  };
  return (
    <form className="authbox" key={view} onSubmit={onSubmit}>
      <h1>{v.title}</h1>
      {view === "signup" && <p className="muted">See your enquiries and quotes in one place.</p>}
      {view === "reset" && <p className="muted">If {email} has an account, a code is on its way. It works for 15 minutes.</p>}
      {view === "signup" && <><label>Your name<input name="name" required maxLength={80} autoComplete="name" /></label><label>Phone number<input name="phone" type="tel" maxLength={25} autoComplete="tel" /></label></>}
      {view !== "reset" && <label>Email<input type="email" required maxLength={120} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>}
      {view === "reset" && <label>Code<input name="code" required inputMode="numeric" autoComplete="one-time-code" /></label>}
      {view !== "forgot" && <label>{view === "login" ? "Password" : "New password, 8 characters or more"}<input name="password" type="password" required minLength={view === "login" ? undefined : 8} autoComplete={view === "login" ? "current-password" : "new-password"} /></label>}
      {state.error && <p className="err" role="alert">{state.error}</p>}
      <button className="btn" disabled={state.busy}>{state.busy ? "Please wait" : v.button}</button>
      <div className="swaps">
        {view !== "login" && <button type="button" className="link" onClick={() => go("login")}>Back to log in</button>}
        {view === "login" && <><button type="button" className="link" onClick={() => go("signup")}>Create an account</button><button type="button" className="link" onClick={() => go("forgot")}>Forgot password</button></>}
      </div>
    </form>
  );
}

function Dashboard() {
  const { user, setUser, logout } = useAuth();
  const { waHello } = useSite();
  const [quotes, setQuotes] = useState(null), [error, setError] = useState(""), [profile, setProfile] = useState("");
  useEffect(() => { api("/my/quotes").then(setQuotes, e => (e.status === 401 ? setUser(null) : setError(e.message))); }, []);
  const save = async e => {
    e.preventDefault();
    try { setUser((await api("/auth/me", { method: "PUT", body: Object.fromEntries(new FormData(e.currentTarget)) })).user); setProfile("Saved"); }
    catch (err) { setProfile(err.message); }
  };
  return (
    <>
      <div className="top"><h1>Hello, {user.name}</h1><button className="btn line" onClick={logout}>Log out</button></div>
      <div className="acctcols">
        <section>
          <h2>My enquiries</h2>
          {error && <p className="err" role="alert">{error}</p>}
          {quotes?.length === 0 && <div className="empty"><p>You have not sent an enquiry yet. Choose a design and ask for a quote, and it will show here.</p><Link className="btn" to="/products">Browse furniture</Link></div>}
          {quotes?.map(q => (
            <article className="myquote" key={q.id}>
              <div><b>{q.need || q.design.split("\n")[0]}</b><span className={`tag ${q.status}`}>{q.status}</span></div>
              <small>Sent on {day(q.createdAt)}</small>
              {q.design && q.need && <p>{q.design}</p>}{!q.need && q.design.includes("\n") && <p>{q.design.split("\n").slice(1).join("\n")}</p>}
              {q.details && <p>{q.details}</p>}
              {q.price && <p className="price">Our quote: <b>{q.price}</b></p>}
            </article>
          ))}
          {quotes?.length > 0 && <div className="actions"><Link className="btn" to="/contact">New enquiry</Link><a className="btn wa" href={waHello}>Ask on WhatsApp</a></div>}
        </section>
        <form className="authbox" onSubmit={save} onChange={() => setProfile("")}>
          <h2>My details</h2>
          <p className="muted">{user.email}</p>
          <label>Your name<input name="name" required maxLength={80} defaultValue={user.name} autoComplete="name" /></label>
          <label>Phone number<input name="phone" type="tel" maxLength={25} defaultValue={user.phone} autoComplete="tel" /></label>
          <button className="btn line">Save details</button>
          <p role="status">{profile}</p>
        </form>
      </div>
    </>
  );
}
