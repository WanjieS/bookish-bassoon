import { cookies } from "next/headers";
import { checkPassword, createSessionToken, SESSION_COOKIE, SESSION_TTL_MS } from "@/lib/session";
import { fingerprint, rateLimit, tooMany } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!process.env.ADMIN_PASSWORD)
    return Response.json({ error: "Admin is disabled: set ADMIN_PASSWORD in .env.local." }, { status: 503 });

  const rl = rateLimit(`login:${fingerprint(req)}`, 5, 15 * 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter, "Too many attempts. The kernel is cooling down.");

  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (typeof password !== "string" || !(await checkPassword(password)))
    return Response.json({ error: "Access denied." }, { status: 401 });

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return Response.json({ ok: true });
}
