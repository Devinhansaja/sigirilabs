import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Admin session: a signed, expiring token in an httpOnly cookie.
 * Needs ADMIN_PASSWORD and ADMIN_SESSION_SECRET (32+ random characters).
 * Without both, the admin is switched off.
 */
export const SESSION_COOKIE = "sl_admin";
export const SESSION_HOURS = 8;

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && secret());
}

const sign = (payload: string, key: string) => createHmac("sha256", key).update(payload).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  const key = secret();
  if (!expected || !key) return false;
  // Compare HMACs so the comparison is constant-time regardless of length.
  return safeEqual(sign(input, key), sign(expected, key));
}

export function createSession() {
  const key = secret();
  if (!key) throw new Error("ADMIN_SESSION_SECRET is not set");
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600_000 })).toString("base64url");
  return `${payload}.${sign(payload, key)}`;
}

export function verifySession(token: string | undefined) {
  const key = secret();
  if (!token || !key) return false;
  const [payload, mac] = token.split(".");
  if (!payload || !mac || !safeEqual(sign(payload, key), mac)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export const sessionCookie = (value: string, maxAge: number) => ({
  name: SESSION_COOKIE,
  value,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge,
});
