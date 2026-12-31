import crypto from "node:crypto";
import { promisify } from "node:util";
import { db } from "./db.js";

const scrypt = promisify(crypto.scrypt);
const DAYS = 14;
export const sha = text => crypto.createHash("sha256").update(text).digest("hex");

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${(await scrypt(password, salt, 64)).toString("hex")}`;
}
// Does the same work for an unknown email, so replies do not reveal who has an account
const BLANK = `${"0".repeat(32)}:${"0".repeat(128)}`;
export async function checkPassword(password, stored) {
  const [salt, hash] = (stored || BLANK).split(":");
  return crypto.timingSafeEqual(await scrypt(password, salt, 64), Buffer.from(hash, "hex")) && Boolean(stored);
}
export const sameText = (a, b) => crypto.timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));

const readToken = req => /(?:^|;\s*)tlf_session=([\w-]+)/.exec(req.headers.cookie || "")?.[1];
const cookie = req => ({ httpOnly: true, sameSite: "lax", secure: req.secure, path: "/" });

export async function startSession(req, res, user) {
  const token = crypto.randomBytes(32).toString("base64url"), expires = new Date(Date.now() + DAYS * 864e5);
  await (await db()).collection("sessions").insertOne({ _id: sha(token), userId: user._id, expires });
  res.cookie("tlf_session", token, { ...cookie(req), expires });
}
export async function endSession(req, res) {
  const token = readToken(req);
  if (token) await (await db()).collection("sessions").deleteOne({ _id: sha(token) });
  res.clearCookie("tlf_session", cookie(req));
}
export async function currentUser(req) {
  const token = readToken(req);
  if (!token) return null;
  const d = await db(), session = await d.collection("sessions").findOne({ _id: sha(token), expires: { $gt: new Date() } });
  return session && d.collection("users").findOne({ _id: session.userId });
}
export const publicUser = u => u && { name: u.name, email: u.email, phone: u.phone, admin: u.role === "admin" };

export async function needUser(req, res, next) {
  req.user = await currentUser(req);
  if (!req.user) return res.status(401).json({ error: "Please log in again." });
  next();
}
export async function needAdmin(req, res, next) {
  req.user = await currentUser(req);
  if (req.user?.role !== "admin") return res.status(req.user ? 403 : 401).json({ error: "Please log in as admin." });
  next();
}

// Simple per-visitor limit, kept in memory
export function limit(max, minutes) {
  const seen = new Map();
  setInterval(() => { const now = Date.now(); for (const [k, v] of seen) if (v.until < now) seen.delete(k); }, 60000).unref();
  return (req, res, next) => {
    const now = Date.now();
    let hit = seen.get(req.ip);
    if (!hit || hit.until < now) seen.set(req.ip, (hit = { n: 0, until: now + minutes * 60000 }));
    if (++hit.n > max) return res.status(429).json({ error: `Too many tries. Please wait ${minutes} minutes.` });
    next();
  };
}
