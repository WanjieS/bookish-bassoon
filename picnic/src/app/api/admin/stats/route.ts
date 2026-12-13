import { sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/admin-guard";
import { ROLES } from "@/lib/event";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const db = await getDb();
  const rsvps = await db.select({ role: schema.rsvps.role }).from(schema.rsvps).all();
  const byRole = Object.fromEntries(ROLES.map((r) => [r, 0])) as Record<string, number>;
  for (const r of rsvps) {
    byRole[r.role] = (byRole[r.role] ?? 0) + 1;
  }
  const takes = (await db
    .select({ n: sql<number>`count(*)`, starred: sql<number>`coalesce(sum(${schema.takes.starred}), 0)` })
    .from(schema.takes)
    .get())!;
  const votes = (await db.select({ n: sql<number>`count(*)` }).from(schema.debateVotes).get())!;

  return Response.json(
    { totalRsvps: rsvps.length, byRole, totalTakes: takes.n, starredTakes: takes.starred, totalVotes: votes.n },
    { headers: { "Cache-Control": "no-store" } },
  );
}
