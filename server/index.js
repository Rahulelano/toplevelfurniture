import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { ObjectId } from "mongodb";
import { CONTENT, slug } from "../shared/defaults.js";
import { checkPassword, currentUser, endSession, hashPassword, limit, needAdmin, needUser, publicUser, sameText, sha, startSession } from "./auth.js";
import { clearSite, db, getContent, getSite } from "./db.js";
import { lock, mailError, mailSettings, sendMail, transport } from "./mail.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
try { process.loadEnvFile(path.join(root, ".env")); } catch { /* on hosting, settings come from its own panel */ }

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "SAMEORIGIN", "Referrer-Policy": "strict-origin-when-cross-origin" });
  // Other websites may not make changes using a visitor's login
  if (!["GET", "HEAD"].includes(req.method) && req.headers.origin) {
    let host; try { host = new URL(req.headers.origin).host; } catch { /* "null" origin */ }
    if (host !== req.headers.host) return res.status(403).json({ error: "Not allowed" });
  }
  next();
});

const api = express.Router();
app.use("/api", api);
api.use((req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
api.use(express.json({ limit: "400kb" }));

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const email = v => text(v, 120).toLowerCase();
const isEmail = v => /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(v);
const fail = (status, message) => Object.assign(new Error(message), { status });
const idOf = v => { if (!/^[a-f0-9]{24}$/.test(v)) throw fail(404, "Not found"); return new ObjectId(v); };
const goodPassword = v => { if (typeof v !== "string" || v.length < 8 || v.length > 200) throw fail(400, "Use a password with at least 8 characters."); return v; };

/* ---------- public ---------- */
api.get("/site", async (req, res) => res.json(await getSite()));

api.get("/images/:id", async (req, res) => {
  const image = await (await db()).collection("images").findOne({ _id: idOf(req.params.id) });
  if (!image) throw fail(404, "Not found");
  res.set({ "Content-Type": image.type, "Cache-Control": "public, max-age=31536000, immutable" }).send(image.data.buffer);
});

api.post("/quotes", limit(8, 10), async (req, res) => {
  const b = req.body || {};
  if (text(b.website)) return res.json({ ok: true }); // hidden box that only spam robots fill in
  const quote = { name: text(b.name, 80), phone: text(b.phone, 25), email: email(b.email), need: text(b.need, 120), details: text(b.details, 2000), design: text(b.design, 3000) };
  if (!quote.name) throw fail(400, "Please enter your name.");
  if (quote.phone.replace(/\D/g, "").length < 10) throw fail(400, "Please enter a phone number with at least 10 digits.");
  if (quote.email && !isEmail(quote.email)) throw fail(400, "Please check the email address.");
  const user = await currentUser(req);
  await (await db()).collection("quotes").insertOne({ ...quote, userId: user?._id || null, status: "New", price: "", note: "", createdAt: new Date() });
  res.json({ ok: true });
  // The enquiry is already saved, so an email problem never loses it
  sendMail({
    subject: `New enquiry from ${quote.name}`.replace(/\s+/g, " "),
    ...(quote.email && { replyTo: quote.email }),
    text: [["Name", quote.name], ["Phone", quote.phone], ["Email", quote.email], ["Looking for", quote.need], ["Details", quote.details], ["Design", quote.design]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n") + "\n\nOpen the admin panel on your website to reply and update this enquiry.",
  }).then(sent => sent && db().then(d => d.collection("settings").updateOne({ _id: "mail" }, { $set: { lastError: "" } })))
    .catch(async e => { console.error("Email:", e.message); await (await db()).collection("settings").updateOne({ _id: "mail" }, { $set: { lastError: mailError(e), lastErrorAt: new Date() } }); })
    .catch(e => console.error("Email:", e.message));
});

/* ---------- accounts ---------- */
const auth = express.Router();
api.use("/auth", auth);
const tries = limit(15, 10);

auth.get("/me", async (req, res) => res.json({ user: publicUser(await currentUser(req)) }));
auth.get("/setup", async (req, res) => res.json({ needed: !(await (await db()).collection("users").findOne({ role: "admin" })) }));

auth.post("/signup", tries, async (req, res) => {
  const user = { name: text(req.body?.name, 80), email: email(req.body?.email), phone: text(req.body?.phone, 25), role: "customer", createdAt: new Date() };
  if (!user.name) throw fail(400, "Please enter your name.");
  if (!isEmail(user.email)) throw fail(400, "Please check the email address.");
  user.password = await hashPassword(goodPassword(req.body?.password));
  try { await (await db()).collection("users").insertOne(user); }
  catch (e) { throw e.code === 11000 ? fail(400, "This email already has an account. Please log in.") : e; }
  await startSession(req, res, user);
  res.json({ user: publicUser(user) });
});

auth.post("/login", tries, async (req, res) => {
  const user = await (await db()).collection("users").findOne({ email: email(req.body?.email) });
  if (!(await checkPassword(String(req.body?.password || "").slice(0, 200), user?.password))) throw fail(400, "Email or password is not correct.");
  await startSession(req, res, user);
  res.json({ user: publicUser(user) });
});

auth.post("/logout", async (req, res) => { await endSession(req, res); res.json({ ok: true }); });

auth.put("/me", needUser, async (req, res) => {
  const set = { name: text(req.body?.name, 80), phone: text(req.body?.phone, 25) };
  if (!set.name) throw fail(400, "Please enter your name.");
  await (await db()).collection("users").updateOne({ _id: req.user._id }, { $set: set });
  res.json({ user: publicUser({ ...req.user, ...set }) });
});

async function setPassword(d, user, password) {
  await d.collection("users").updateOne({ _id: user._id }, { $set: { password: await hashPassword(password) } });
  await d.collection("sessions").deleteMany({ userId: user._id }); // logs out every device
}

auth.post("/forgot", limit(5, 15), async (req, res) => {
  const d = await db(), address = email(req.body?.email), mail = await mailSettings();
  if (!mail.active) throw fail(400, "Password reset by email is not available now. Please call us.");
  const user = await d.collection("users").findOne({ email: address });
  res.json({ ok: true }); // same answer whether or not the account exists
  if (!user) return;
  const code = String(crypto.randomInt(1e7, 1e8));
  await d.collection("resets").updateOne({ _id: address }, { $set: { code: sha(code), tries: 0, expires: new Date(Date.now() + 15 * 60000) } }, { upsert: true })
    .then(() => sendMail({ to: address, subject: "Your password reset code", text: `Your code is ${code}. It works for 15 minutes.\n\nIf you did not ask for this, ignore this email.` }, mail))
    .catch(e => console.error("Reset email:", e.message));
});

auth.post("/reset", tries, async (req, res) => {
  const d = await db(), address = email(req.body?.email), password = goodPassword(req.body?.password);
  const reset = await d.collection("resets").findOneAndUpdate({ _id: address, expires: { $gt: new Date() }, tries: { $lt: 5 } }, { $inc: { tries: 1 } });
  if (!reset || !sameText(sha(text(req.body?.code)), reset.code)) throw fail(400, "The code is wrong or too old. Please ask for a new one.");
  const user = await d.collection("users").findOne({ email: address });
  await d.collection("resets").deleteOne({ _id: address });
  await setPassword(d, user, password);
  await startSession(req, res, user);
  res.json({ user: publicUser(user) });
});

// Creates the admin login, or resets its password. Needs SETUP_CODE from the server's private settings.
auth.post("/setup", limit(6, 15), async (req, res) => {
  const code = process.env.SETUP_CODE || "";
  if (code.length < 8 || !sameText(text(req.body?.code), code)) throw fail(400, "The setup code is not correct.");
  const address = email(req.body?.email), password = goodPassword(req.body?.password), d = await db();
  if (!isEmail(address)) throw fail(400, "Please check the email address.");
  await d.collection("users").updateOne({ email: address }, { $set: { role: "admin" }, $setOnInsert: { name: "Admin", phone: "", createdAt: new Date() } }, { upsert: true });
  const user = await d.collection("users").findOne({ email: address });
  await setPassword(d, user, password);
  await startSession(req, res, user);
  res.json({ user: publicUser(user) });
});

const showQuote = ({ _id, userId, note, ...q }) => ({ id: _id, ...q });
api.get("/my/quotes", needUser, async (req, res) => {
  const list = await (await db()).collection("quotes").find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(100).toArray();
  res.json(list.map(showQuote)); // the private note stays with the admin
});

/* ---------- admin ---------- */
const admin = express.Router();
api.use("/admin", needAdmin, admin);
const STATUSES = ["New", "Contacted", "Quoted", "Confirmed", "Completed", "Cancelled"];

admin.get("/quotes", async (req, res) => {
  const quotes = (await db()).collection("quotes"), filter = {}, q = text(req.query.q, 80);
  if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (q) { const has = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" }; filter.$or = ["name", "phone", "email", "need", "details", "design", "note"].map(k => ({ [k]: has })); }
  const [list, groups] = await Promise.all([quotes.find(filter).sort({ createdAt: -1 }).limit(300).toArray(), quotes.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]).toArray()]);
  res.json({ quotes: list.map(({ note, ...x }) => ({ ...showQuote(x), note })), counts: Object.fromEntries(groups.map(g => [g._id, g.n])), statuses: STATUSES });
});
admin.patch("/quotes/:id", async (req, res) => {
  const set = {}, b = req.body || {};
  if ("status" in b) { if (!STATUSES.includes(b.status)) throw fail(400, "Unknown status"); set.status = b.status; }
  if ("price" in b) set.price = text(b.price, 60);
  if ("note" in b) set.note = text(b.note, 2000);
  if (!Object.keys(set).length) throw fail(400, "Nothing to save");
  const done = await (await db()).collection("quotes").updateOne({ _id: idOf(req.params.id) }, { $set: set });
  if (!done.matchedCount) throw fail(404, "This enquiry no longer exists.");
  res.json({ ok: true });
});
admin.delete("/quotes/:id", async (req, res) => { await (await db()).collection("quotes").deleteOne({ _id: idOf(req.params.id) }); res.json({ ok: true }); });

admin.get("/products", async (req, res) => {
  const list = await (await db()).collection("products").find().sort({ order: 1 }).toArray();
  res.json(list.map(({ _id, order, ...p }) => ({ id: _id, ...p })));
});
const isImage = v => /^\/(photos|api\/images)\/[\w./-]+$/.test(v) && !v.includes("..");
async function readProduct(b = {}) {
  const p = { cat: text(b.cat, 60), name: text(b.name, 100), text: text(b.text, 600), img: text(b.img, 200), hidden: b.hidden === true, strip: b.strip === true };
  if (!p.name) throw fail(400, "Please enter the product name.");
  if (!isImage(p.img)) throw fail(400, "Please add a photo.");
  if (!(await getContent()).catalogue.categories.some(c => c.id === p.cat)) throw fail(400, "Please choose a category.");
  return p;
}
admin.post("/products", async (req, res) => {
  const products = (await db()).collection("products"), p = await readProduct(req.body);
  const base = slug(p.name) || "product", first = await products.find().sort({ order: 1 }).limit(1).next();
  for (let n = 1; ; n++) { // same name again gets -2, -3 ...
    try { await products.insertOne({ _id: n > 1 ? `${base}-${n}` : base, ...p, order: (first?.order ?? 0) - 1 }); break; }
    catch (e) { if (e.code !== 11000 || n > 50) throw e; }
  }
  clearSite(); res.json({ ok: true });
});
admin.put("/products/:id", async (req, res) => {
  const done = await (await db()).collection("products").updateOne({ _id: String(req.params.id) }, { $set: await readProduct(req.body) });
  if (!done.matchedCount) throw fail(404, "This product no longer exists.");
  clearSite(); res.json({ ok: true });
});
admin.delete("/products/:id", async (req, res) => { await (await db()).collection("products").deleteOne({ _id: String(req.params.id) }); clearSite(); res.json({ ok: true }); });

admin.get("/content", async (req, res) => res.json(await getContent()));

// Keeps only fields the site knows, in the right type
function conform(v, like) {
  if (Array.isArray(like)) return (Array.isArray(v) ? v : []).slice(0, 60).map(x => conform(x, like[0]));
  if (typeof like === "object") return Object.fromEntries(Object.keys(like).map(k => [k, conform(v?.[k], like[k])]));
  if (typeof like === "boolean") return v === true;
  return text(v, 3000);
}
admin.put("/content/:part", async (req, res) => {
  const { part } = req.params, d = await db();
  if (!Object.hasOwn(CONTENT, part)) throw fail(404, "Not found");
  const value = conform(req.body?.value, CONTENT[part]);
  if (part === "shop" && (!value.name || !value.phones.filter(Boolean).length)) throw fail(400, "The shop needs a name and at least one phone number.");
  if (part === "shop") value.phones = value.phones.filter(Boolean);
  if (part === "hero") value.slides.forEach(s => { if (!/^\/(?!\/)/.test(s.to)) s.to = "/products"; });
  if (part === "catalogue") {
    const ids = new Set();
    for (const c of value.categories) {
      if (!c.name) throw fail(400, "Every category needs a name.");
      c.title ||= c.name; c.id = slug(c.id || c.name) || "category"; c.room = c.room === "commercial" ? "commercial" : "home";
      while (ids.has(c.id)) c.id += "-2";
      ids.add(c.id);
    }
    const lost = await d.collection("products").findOne({ cat: { $nin: [...ids] } });
    if (lost) throw fail(400, `"${lost.name}" is still in a category you removed. Move or delete its products first, or hide the category.`);
  }
  await d.collection("settings").updateOne({ _id: "content" }, { $set: { [part]: value } }, { upsert: true });
  clearSite(); res.json(value);
});

const TYPES = [["image/jpeg", b => b[0] === 0xff && b[1] === 0xd8], ["image/png", b => b.subarray(1, 4).toString() === "PNG"], ["image/webp", b => b.subarray(8, 12).toString() === "WEBP"]];
admin.post("/images", express.raw({ type: "image/*", limit: "4mb" }), async (req, res) => {
  const type = Buffer.isBuffer(req.body) && TYPES.find(([, is]) => is(req.body))?.[0];
  if (!type) throw fail(400, "Please choose a JPG, PNG or WebP photo.");
  const { insertedId } = await (await db()).collection("images").insertOne({ type, data: req.body, createdAt: new Date() });
  res.json({ url: `/api/images/${insertedId}` });
});

const showMail = ({ active, user, to, pass, lastError = "", lastErrorAt = null }) => ({ active, user, to, hasPassword: Boolean(pass), lastError, lastErrorAt });
admin.get("/mail", async (req, res) => res.json(showMail(await mailSettings())));
admin.put("/mail", async (req, res) => {
  const old = await mailSettings(), b = req.body || {}, typed = text(b.password, 200).replace(/\s/g, "");
  const s = { active: b.active === true, user: email(b.user), to: email(b.to), pass: typed ? lock(typed) : old.pass || "", lastError: "" };
  if (s.user && !isEmail(s.user)) throw fail(400, "Please check the Gmail address.");
  if (s.to && !isEmail(s.to)) throw fail(400, "Please check the address that gets the notifications.");
  if (s.active) {
    if (!s.user || !s.pass) throw fail(400, "Enter the Gmail address and app password before turning this on.");
    try { await transport(s).verify(); } catch (e) { throw fail(400, mailError(e)); }
  }
  await (await db()).collection("settings").updateOne({ _id: "mail" }, { $set: s }, { upsert: true });
  res.json(showMail(s));
});
admin.post("/mail/test", limit(10, 10), async (req, res) => {
  try {
    if (!(await sendMail({ subject: "Test from your website", text: "Email notifications are working. New enquiries will arrive here." }))) throw new Error("Turn on email notifications and save first.");
  } catch (e) { throw fail(400, mailError(e)); }
  res.json({ ok: true });
});

admin.get("/customers", async (req, res) => {
  const d = await db();
  const [users, counts] = await Promise.all([d.collection("users").find({ role: "customer" }).sort({ createdAt: -1 }).limit(500).toArray(), d.collection("quotes").aggregate([{ $match: { userId: { $ne: null } } }, { $group: { _id: "$userId", n: { $sum: 1 } } }]).toArray()]);
  const n = new Map(counts.map(c => [String(c._id), c.n]));
  res.json(users.map(u => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt, quotes: n.get(String(u._id)) || 0 })));
});

api.use((req, res) => res.status(404).json({ error: "Not found" }));
api.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.too.large") return res.status(413).json({ error: "This is too large. Please use a smaller photo." });
  const status = err.status || (/^Mongo/.test(err.name) || err.message === "Database unavailable" ? 503 : 500);
  if (status >= 500) console.error(req.method, req.originalUrl, err.message);
  res.status(status).json({ error: status === 503 ? "We cannot reach our database now. Please try again soon." : status >= 500 ? "Something went wrong. Please try again." : err.message });
});

/* ---------- pages ---------- */
const server = http.createServer(app);
if (process.argv.includes("--dev")) { // "npm run dev": Vite serves the pages from src/ on this same port
  const { createServer } = await import("vite");
  app.use((await createServer({ root, server: { middlewareMode: true, hmr: { server } } })).middlewares);
}
const dist = path.join(root, "dist");
app.use("/assets", express.static(path.join(dist, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
app.use(express.static(dist, { index: false, maxAge: "1h" }));

const html = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
app.use(async (req, res) => {
  if (!["GET", "HEAD"].includes(req.method) || /\.\w{2,5}$/.test(req.path)) return res.status(404).type("txt").send("Not found");
  let page;
  try { page = await fs.promises.readFile(path.join(dist, "index.html"), "utf8"); }
  catch { return res.status(500).type("txt").send("Run npm run build first."); }
  try { // put the saved content inside the page, so visitors never see old text first
    const site = await getSite(), { seo } = site.content;
    page = page.replace(/<title>.*?<\/title>/, () => `<title>${html(seo.title)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, (_, start) => start + html(seo.description))
      .replace("<!--site-->", () => `<script type="application/json" id="site-data">${JSON.stringify(site).replace(/</g, "\\u003c")}</script>`);
  } catch { /* the page then uses its built-in text */ }
  res.set("Cache-Control", "no-cache").type("html").send(page);
});

const port = process.env.PORT || 7172;
server.on("error", e => { console.error(e.code === "EADDRINUSE" ? `Port ${port} is already in use.` : e.message); process.exit(1); });
server.listen(port, () => {
  console.log(`Website: http://localhost:${port}   Admin: http://localhost:${port}/admin`);
  db().then(() => console.log("MongoDB connected"), e => console.error("MongoDB not connected:", e.message));
});
