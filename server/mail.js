import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { db } from "./db.js";

const key = () => {
  if (!process.env.APP_SECRET) throw new Error("APP_SECRET is not set on the server");
  return crypto.createHash("sha256").update(process.env.APP_SECRET).digest();
};
// The app password is stored locked, and is never sent back to the browser
export function lock(text) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), body].map(b => b.toString("base64")).join(".");
}
export function unlock(saved) {
  const [iv, tag, body] = saved.split(".").map(s => Buffer.from(s, "base64"));
  const d = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(body), d.final()]).toString("utf8");
}

export const mailSettings = async () => (await (await db()).collection("settings").findOne({ _id: "mail" })) || { active: false, user: "", to: "" };

export function transport(s) {
  let pass;
  try { pass = unlock(s.pass); } catch { throw new Error("The saved app password cannot be read. Please enter it again."); }
  // SMTP_HOST is only needed for a mail service other than Gmail
  const host = process.env.SMTP_HOST, port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    ...(host ? { host, port, secure: port === 465 } : { service: "gmail" }),
    auth: { user: s.user, pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
  });
}
export function mailError(e) {
  if (e.code === "EAUTH") return "Gmail did not accept this email and app password. Check that 2-Step Verification is on, and paste the 16-letter app password.";
  if (["ETIMEDOUT", "ECONNECTION", "ESOCKET", "EDNS"].includes(e.code)) return "Could not reach the mail server. Your hosting may be blocking email.";
  return e.message;
}
export async function sendMail(message, settings) {
  const s = settings || (await mailSettings());
  if (!s.active || !s.pass) return false;
  await transport(s).sendMail({ from: { name: "Top Level Furniture website", address: s.user }, ...message, to: message.to || s.to || s.user });
  return true;
}
