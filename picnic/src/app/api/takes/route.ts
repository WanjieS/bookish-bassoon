import { getDb, schema } from "@/db";
import { listTakes, type TakeSort } from "@/lib/takes";
import { validateTake } from "@/lib/validation";
import { moderateTake } from "@/lib/sanitize";
import { fingerprint, rateLimit, tooMany } from "@/lib/rate-limit";
import { getVoterId } from "@/lib/voter";

export async function GET(req: Request) {
  const sortParam = new URL(req.url).searchParams.get("sort");
  const sort: TakeSort = sortParam === "spiciest" || sortParam === "top" ? sortParam : "newest";
  const voter = await getVoterId(false);
  return Response.json({ takes: await listTakes(sort, voter) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const fp = fingerprint(req);
  const burst = rateLimit(`take:burst:${fp}`, 3, 60_000);
  if (!burst.ok) return tooMany(burst.retryAfter, "One hot take at a time. Let it cool for a minute.");
  const hourly = rateLimit(`take:hour:${fp}`, 12, 60 * 60_000);
  if (!hourly.ok) return tooMany(hourly.retryAfter, "You've hit the hourly hot-take quota.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Malformed request." }, { status: 400 });
  }
  const v = validateTake(raw);
  if (!v.ok) return Response.json({ error: v.error }, { status: 422 });
  const mod = moderateTake(v.body);
  if (!mod.ok) return Response.json({ error: mod.reason }, { status: 422 });

  const row = await (await getDb())
    .insert(schema.takes)
    .values({ body: mod.text, spice: v.spice, authorHash: fp, createdAt: Date.now() })
    .returning({
      id: schema.takes.id,
      body: schema.takes.body,
      spice: schema.takes.spice,
      fire: schema.takes.fire,
      skull: schema.takes.skull,
      starred: schema.takes.starred,
      createdAt: schema.takes.createdAt,
    })
    .get();

  return Response.json({ take: { ...row, mine: { fire: false, skull: false } } }, { status: 201 });
}
