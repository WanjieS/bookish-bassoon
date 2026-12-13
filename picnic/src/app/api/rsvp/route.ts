import { randomBytes } from "node:crypto";
import { getDb, schema } from "@/db";
import { validateRsvp } from "@/lib/validation";
import { fingerprint, rateLimit, tooMany } from "@/lib/rate-limit";

function newPassId() {
  return `0x29${randomBytes(2).toString("hex").toUpperCase()}`;
}

/** Drizzle wraps driver errors, so walk the `cause` chain for SQLite's message. */
function isUniqueViolation(e: unknown, column: string) {
  for (let err = e; err instanceof Error; err = err.cause) {
    if (/UNIQUE constraint failed/i.test(err.message) && err.message.includes(column)) return true;
  }
  return false;
}

export async function POST(req: Request) {
  const rl = rateLimit(`rsvp:${fingerprint(req)}`, 6, 10 * 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Malformed request." }, { status: 400 });
  }
  const parsed = validateRsvp(body);
  if (!parsed.ok) return Response.json({ error: "Validation failed.", errors: parsed.errors }, { status: 422 });

  const { name, contact, role } = parsed.data;
  const db = await getDb();
  const createdAt = Date.now();

  for (let attempt = 0; attempt < 5; attempt++) {
    const passId = newPassId();
    try {
      await db.insert(schema.rsvps)
        .values({ name, contact, role, passId, createdAt })
        .run();
      return Response.json({ pass: { name, passId, role, createdAt } }, { status: 201 });
    } catch (e) {
      if (isUniqueViolation(e, "contact"))
        return Response.json(
          { error: "You're already on the manifest. One pass per human.", code: "duplicate" },
          { status: 409 },
        );
      if (isUniqueViolation(e, "pass_id")) continue; // astronomically rare — reroll
      console.error("[rsvp] insert failed", e);
      return Response.json({ error: "Database hiccup. Try again." }, { status: 500 });
    }
  }
  return Response.json({ error: "Could not allocate a pass id." }, { status: 500 });
}
