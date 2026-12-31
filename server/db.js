import { MongoClient } from "mongodb";
import { CONTENT, PRODUCTS, withDefaults } from "../shared/defaults.js";

let ready = null;

async function open() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  try {
    await client.connect();
    const d = client.db(process.env.DB_NAME || "toplevelfurniture");
    await Promise.all([
      d.collection("users").createIndex({ email: 1 }, { unique: true }),
      d.collection("sessions").createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
      d.collection("resets").createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
      d.collection("quotes").createIndex({ createdAt: -1 }),
      d.collection("quotes").createIndex({ userId: 1, createdAt: -1 }),
    ]);
    // First run only: copy the starting products into the database
    if (!(await d.collection("settings").findOne({ _id: "seeded" }))) {
      await d.collection("products").bulkWrite(PRODUCTS.map(({ id, ...p }, i) => ({ updateOne: { filter: { _id: id }, update: { $setOnInsert: { ...p, order: i } }, upsert: true } })));
      await d.collection("settings").updateOne({ _id: "seeded" }, { $set: { at: new Date() } }, { upsert: true });
    }
    return d;
  } catch (e) {
    await client.close().catch(() => {});
    throw e;
  }
}

// One shared connection. A failed attempt is forgotten, so the next request tries again.
export function db() {
  ready ??= open().catch(e => { ready = null; throw e; });
  return ready;
}

let cache = null, failedAt = 0;
export const clearSite = () => { cache = null; };
export const getContent = async () => withDefaults(await (await db()).collection("settings").findOne({ _id: "content" }));

// Everything the public pages need. Kept for 15 seconds, and the last good copy is used if MongoDB is unreachable.
export async function getSite() {
  if (cache && Date.now() - cache.at < 15000) return cache.site;
  if (Date.now() - failedAt < 15000) { if (cache) return cache.site; throw new Error("Database unavailable"); }
  try {
    const d = await db();
    const [content, products] = await Promise.all([getContent(), d.collection("products").find({ hidden: { $ne: true } }).sort({ order: 1 }).toArray()]);
    const site = { content, products: products.map(({ _id, order, hidden, ...p }) => ({ id: _id, ...p })) };
    cache = { at: Date.now(), site };
    return site;
  } catch (e) {
    failedAt = Date.now();
    console.error("Database:", e.message);
    if (cache) return cache.site;
    throw e;
  }
}
export { CONTENT };
