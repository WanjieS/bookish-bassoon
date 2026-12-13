import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/admin-guard";
import { ROLE_LABEL } from "@/lib/event";

/** Neutralises spreadsheet formula injection (=, +, -, @ …) and escapes quotes. */
function csvCell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").toLowerCase().trim();
  const role = url.searchParams.get("role") || "";

  const all = await (await getDb()).select().from(schema.rsvps).orderBy(desc(schema.rsvps.createdAt)).all();
  const rows = all.filter(
      (r) =>
        (!q || r.name.toLowerCase().includes(q) || r.contact.includes(q) || r.passId.toLowerCase().includes(q)) &&
        (!role || r.role === role),
  );

  if (url.searchParams.get("format") === "csv") {
    const header = ["Pass ID", "Name", "Email / Handle", "Role", "RSVP'd at (UTC)"];
    const lines = rows.map((r) =>
      [
        r.passId,
        r.name,
        r.contact,
        ROLE_LABEL[r.role as keyof typeof ROLE_LABEL] ?? r.role,
        new Date(r.createdAt).toISOString(),
      ]
        .map(csvCell)
        .join(","),
    );
    const stamp = new Date().toISOString().slice(0, 10);
    return new Response("﻿" + [header.map(csvCell).join(","), ...lines].join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="cs29-picnic-rsvps-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return Response.json({ rsvps: rows, total: all.length }, { headers: { "Cache-Control": "no-store" } });
}
