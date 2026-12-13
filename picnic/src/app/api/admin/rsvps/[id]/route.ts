import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/admin-guard";

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/rsvps/[id]">) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return Response.json({ error: "Bad id." }, { status: 400 });
  const res = await (await getDb()).delete(schema.rsvps).where(eq(schema.rsvps.id, id)).run();
  return res.rowsAffected ? Response.json({ ok: true }) : Response.json({ error: "Not found." }, { status: 404 });
}
