import "server-only";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  await io(); // token expiry check reads the clock: do it at request time
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** Defence in depth: proxy.ts already blocks /api/admin/*, but each handler re-checks. */
export async function requireAdmin(): Promise<Response | null> {
  return (await isAdmin()) ? null : Response.json({ error: "Unauthorized" }, { status: 401 });
}
