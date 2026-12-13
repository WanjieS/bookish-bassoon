import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/admin-guard";

async function parseId(ctx: RouteContext<"/api/admin/takes/[id]">) {
  const id = Number((await ctx.params).id);
  return Number.isInteger(id) ? id : null;
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/takes/[id]">) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = await parseId(ctx);
  const { starred } = (await req.json().catch(() => ({}))) as { starred?: unknown };
  if (id === null || typeof starred !== "boolean") return Response.json({ error: "Bad request." }, { status: 400 });
  const res = getDb().update(schema.takes).set({ starred }).where(eq(schema.takes.id, id)).run();
  return res.changes ? Response.json({ ok: true, starred }) : Response.json({ error: "Not found." }, { status: 404 });
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/takes/[id]">) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = await parseId(ctx);
  if (id === null) return Response.json({ error: "Bad id." }, { status: 400 });
  const db = getDb();
  const changes = db.transaction((tx) => {
    tx.delete(schema.takeReactions).where(eq(schema.takeReactions.takeId, id)).run();
    return tx.delete(schema.takes).where(eq(schema.takes.id, id)).run().changes;
  });
  return changes ? Response.json({ ok: true }) : Response.json({ error: "Not found." }, { status: 404 });
}
