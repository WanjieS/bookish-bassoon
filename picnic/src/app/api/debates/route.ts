import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { DEBATES } from "@/lib/event";
import { fingerprint, rateLimit, tooMany } from "@/lib/rate-limit";
import { getVoterId } from "@/lib/voter";

async function tally(voterId: string | null) {
  const db = await getDb();
  const v = schema.debateVotes;
  const rows = await db.select({ debateId: v.debateId, n: sql<number>`count(*)` }).from(v).groupBy(v.debateId).all();
  const counts = Object.fromEntries(DEBATES.map((d) => [d.id, 0]));
  for (const r of rows) if (r.debateId in counts) counts[r.debateId] = r.n;
  const mine = voterId ? ((await db.select({ d: v.debateId }).from(v).where(eq(v.voterId, voterId)).get())?.d ?? null) : null;
  return { counts, mine };
}

export async function GET() {
  return Response.json(await tally(await getVoterId(false)), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const rl = rateLimit(`vote:${fingerprint(req)}`, 20, 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  const { debateId } = (await req.json().catch(() => ({}))) as { debateId?: string };
  if (!DEBATES.some((d) => d.id === debateId)) return Response.json({ error: "Unknown motion." }, { status: 400 });

  const voterId = (await getVoterId(true))!;
  await (await getDb())
    .insert(schema.debateVotes)
    .values({ voterId, debateId: debateId!, createdAt: Date.now() })
    .onConflictDoUpdate({ target: schema.debateVotes.voterId, set: { debateId: debateId!, createdAt: Date.now() } })
    .run();
  return Response.json(await tally(voterId));
}
