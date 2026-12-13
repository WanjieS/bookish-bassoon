import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

const VOTER_COOKIE = "picnic_vid";

/** Anonymous, httpOnly voter id — lets people react/vote once without an account. */
export async function getVoterId(create: boolean): Promise<string | null> {
  const store = await cookies();
  const existing = store.get(VOTER_COOKIE)?.value;
  if (existing && /^[0-9a-f-]{36}$/.test(existing)) return existing;
  if (!create) return null;
  const id = randomUUID();
  store.set(VOTER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  return id;
}
