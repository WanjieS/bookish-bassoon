import { and, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { fingerprint, rateLimit, tooMany } from "@/lib/rate-limit";
import { getVoterId } from "@/lib/voter";

export async function POST(req: Request, ctx: RouteContext<"/api/takes/[id]/react">) {
  const rl = rateLimit(`react:${fingerprint(req)}`, 60, 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  const id = Number((await ctx.params).id);
  const body = (await req.json().catch(() => ({}))) as { kind?: string };
  const kind = body.kind;
  if (!Number.isInteger(id) || (kind !== "fire" && kind !== "skull"))
    return Response.json({ error: "Bad reaction." }, { status: 400 });

  const voterId = (await getVoterId(true))!;
  const db = await getDb();
  const t = schema.takes;
  const r = schema.takeReactions;
  const col = kind === "fire" ? t.fire : t.skull;

  const result = await db.transaction(async (tx) => {
    const take = await tx.select({ id: t.id }).from(t).where(eq(t.id, id)).get();
    if (!take) return null;
    const match = and(eq(r.takeId, id), eq(r.voterId, voterId), eq(r.kind, kind));
    const existing = await tx.select().from(r).where(match).get();
    if (existing) {
      await tx.delete(r).where(match).run();
      await tx.update(t).set({ [kind]: sql`MAX(${col} - 1, 0)` }).where(eq(t.id, id)).run();
    } else {
      await tx.insert(r).values({ takeId: id, voterId, kind }).run();
      await tx.update(t).set({ [kind]: sql`${col} + 1` }).where(eq(t.id, id)).run();
    }
    const counts = (await tx.select({ fire: t.fire, skull: t.skull }).from(t).where(eq(t.id, id)).get())!;
    return { ...counts, active: !existing };
  });

  if (!result) return Response.json({ error: "That take was removed." }, { status: 404 });
  return Response.json(result);
}
