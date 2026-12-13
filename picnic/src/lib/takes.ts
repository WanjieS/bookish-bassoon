import "server-only";
import { desc, sql, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

export type PublicTake = {
  id: number;
  body: string;
  spice: string;
  fire: number;
  skull: number;
  starred: boolean;
  createdAt: number;
  mine?: { fire: boolean; skull: boolean };
};

export type TakeSort = "newest" | "spiciest" | "top";

const SPICE_RANK = sql`CASE ${schema.takes.spice} WHEN 'kernel_panic' THEN 3 WHEN 'controversial' THEN 2 ELSE 1 END`;

export async function listTakes(sort: TakeSort, voterId: string | null, limit = 200): Promise<PublicTake[]> {
  const db = await getDb();
  const t = schema.takes;
  const order =
    sort === "top"
      ? [desc(sql`${t.fire} + ${t.skull}`), desc(t.createdAt)]
      : sort === "spiciest"
        ? [desc(SPICE_RANK), desc(sql`${t.fire} + ${t.skull}`), desc(t.createdAt)]
        : [desc(t.createdAt)];

  const rows = await db
    .select({ id: t.id, body: t.body, spice: t.spice, fire: t.fire, skull: t.skull, starred: t.starred, createdAt: t.createdAt })
    .from(t)
    .orderBy(...order)
    .limit(limit)
    .all();

  if (!voterId) return rows;
  const mine = await db
    .select({ takeId: schema.takeReactions.takeId, kind: schema.takeReactions.kind })
    .from(schema.takeReactions)
    .where(eq(schema.takeReactions.voterId, voterId))
    .all();
  const map = new Map<number, { fire: boolean; skull: boolean }>();
  for (const r of mine) {
    const m = map.get(r.takeId) ?? { fire: false, skull: false };
    m[r.kind as "fire" | "skull"] = true;
    map.set(r.takeId, m);
  }
  return rows.map((r) => ({ ...r, mine: map.get(r.id) ?? { fire: false, skull: false } }));
}
