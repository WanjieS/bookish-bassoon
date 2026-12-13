/**
 * Admin session tokens: `<expiresAtMs>.<base64url(HMAC-SHA256(secret, expiresAtMs))>`.
 * Uses Web Crypto only, so it runs identically in proxy.ts and in route handlers.
 */
export const SESSION_COOKIE = "picnic_admin";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12h — one picnic day

const enc = new TextEncoder();

function secret(): string | null {
  const s = process.env.SESSION_SECRET || (process.env.ADMIN_PASSWORD ? `derived:${process.env.ADMIN_PASSWORD}` : "");
  return s.length ? s : null;
}

function b64url(buf: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(key: string, msg: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(): Promise<string> {
  const s = secret();
  if (!s) throw new Error("ADMIN_PASSWORD is not configured");
  const exp = String(Date.now() + SESSION_TTL_MS);
  return `${exp}.${await hmac(s, exp)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  const s = secret();
  if (!s || !token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(s, exp));
}

/** Compares digests rather than raw strings so length doesn't leak either. */
export async function checkPassword(attempt: string): Promise<boolean> {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(attempt)),
    crypto.subtle.digest("SHA-256", enc.encode(real)),
  ]);
  return safeEqual(b64url(a), b64url(b));
}
