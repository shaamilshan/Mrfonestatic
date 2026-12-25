import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { logins } from "./db.js";

const PASSWORD = process.env.ADMIN_PASSWORD || "";
const SECRET = process.env.SESSION_SECRET || "";
if (PASSWORD.length < 8 || SECRET.length < 32) {
  throw new Error("Set ADMIN_PASSWORD (8+ characters) and SESSION_SECRET (32+ characters) in .env");
}

const COOKIE = "mrfone_admin";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const digest = (value) => createHash("sha256").update(String(value)).digest();
const sign = (expires) => createHmac("sha256", SECRET).update(`${expires}.${PASSWORD}`).digest("hex");

function isSignedIn(req) {
  const match = (req.headers.cookie || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([a-f0-9]{64})`));
  if (!match || Number(match[1]) < Date.now()) return false;
  return timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1])));
}

// Kept in the database because Vercel may answer each request from a different copy of the server.
export async function login(req, res, next) {
  const entry = await logins.findOne({ _id: req.ip, until: { $gt: new Date() } });
  if (entry && entry.count >= 10) {
    return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
  }
  if (!timingSafeEqual(digest(req.body?.password ?? ""), digest(PASSWORD))) {
    const until = new Date(Date.now() + 15 * 60 * 1000);
    await logins.updateOne({ _id: req.ip }, entry ? { $inc: { count: 1 } } : { $set: { count: 1, until } }, { upsert: true });
    return res.status(401).json({ error: "Wrong password." });
  }
  await logins.deleteOne({ _id: req.ip });
  const expires = Date.now() + WEEK;
  res.cookie(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: req.secure,
    maxAge: WEEK,
    path: "/api",
  });
  res.json({ ok: true });
  next();
}

export function logout(_req, res) {
  res.clearCookie(COOKIE, { path: "/api" });
  res.json({ ok: true });
}

export function requireAdmin(req, res, next) {
  if (!isSignedIn(req)) return res.status(401).json({ error: "Please sign in." });
  next();
}
