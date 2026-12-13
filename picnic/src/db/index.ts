import "server-only";
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

/**
 * libSQL (Turso). In production set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN.
 * Locally, with neither set, it falls back to a plain SQLite file — zero config. Tables are created on first connection, so `npm run dev`
 * works with no migration step. The DDL mirrors ./schema.ts — keep them in sync.
 */
const DDL = `
CREATE TABLE IF NOT EXISTS rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  role TEXT NOT NULL,
  pass_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS rsvps_contact_uq ON rsvps(contact);
CREATE UNIQUE INDEX IF NOT EXISTS rsvps_pass_uq ON rsvps(pass_id);

CREATE TABLE IF NOT EXISTS takes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  body TEXT NOT NULL,
  spice TEXT NOT NULL,
  fire INTEGER NOT NULL DEFAULT 0,
  skull INTEGER NOT NULL DEFAULT 0,
  starred INTEGER NOT NULL DEFAULT 0,
  author_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS takes_created_idx ON takes(created_at);

CREATE TABLE IF NOT EXISTS take_reactions (
  take_id INTEGER NOT NULL,
  voter_id TEXT NOT NULL,
  kind TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS reactions_uq ON take_reactions(take_id, voter_id, kind);

CREATE TABLE IF NOT EXISTS debate_votes (
  voter_id TEXT PRIMARY KEY,
  debate_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
`;

const SEED_TAKES: [string, string][] = [
  ["Recursion is just a loop that went to therapy.", "mild"],
  ["Nobody actually understands pointers. We just agreed to stop asking.", "controversial"],
  ["Discrete math should be taught before anyone is allowed to touch a keyboard.", "controversial"],
  ["Dark mode is a personality, not a preference.", "kernel_panic"],
];

type Db = LibSQLDatabase<typeof schema>;
const g = globalThis as unknown as { __picnicDb?: Promise<Db> };

function makeClient(): Client {
  const url = process.env.TURSO_DATABASE_URL;
  if (url) return createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  const file = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.DATABASE_PATH || "./data/picnic.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return createClient({ url: `file:${file}` });
}

async function init(): Promise<Db> {
  const client = makeClient();
  await client.executeMultiple(DDL);

  // Migration: the event has no food, so older databases drop the dietary columns.
  const cols = (await client.execute("PRAGMA table_info(rsvps)")).rows.map((r) => String(r.name));
  for (const c of ["dietary", "dietary_other"]) if (cols.includes(c)) await client.execute(`ALTER TABLE rsvps DROP COLUMN ${c}`);

  const n = Number((await client.execute("SELECT COUNT(*) AS n FROM takes")).rows[0].n);
  if (n === 0 && process.env.SEED_DEMO_TAKES !== "false") {
    const now = Date.now();
    await client.batch(
      SEED_TAKES.map(([body, spice], i) => ({
        sql: "INSERT INTO takes (body, spice, fire, skull, author_hash, created_at) VALUES (?, ?, ?, ?, 'seed', ?)",
        args: [body, spice, 3 + i * 2, i, now - (i + 1) * 3_600_000],
      })),
      "write",
    );
  }

  return drizzle(client, { schema });
}

/** Connects (and bootstraps the schema) once per server instance. */
export function getDb(): Promise<Db> {
  g.__picnicDb ??= init().catch((e) => {
    g.__picnicDb = undefined; // retry on the next request
    throw e;
  });
  return g.__picnicDb;
}

export { schema };
