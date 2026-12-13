import "server-only";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

/**
 * Zero-config SQLite. Tables are created on first connection, so `npm run dev`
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

type Db = BetterSQLite3Database<typeof schema>;
const g = globalThis as unknown as { __picnicDb?: Db };

export function getDb(): Db {
  if (g.__picnicDb) return g.__picnicDb;

  const file = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.DATABASE_PATH || "./data/picnic.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("busy_timeout = 3000");
  sqlite.exec(DDL);

  // Migration: the event has no food, so older databases drop the dietary columns.
  const cols = (sqlite.prepare("PRAGMA table_info(rsvps)").all() as { name: string }[]).map((c) => c.name);
  for (const c of ["dietary", "dietary_other"]) if (cols.includes(c)) sqlite.exec(`ALTER TABLE rsvps DROP COLUMN ${c}`);

  const { n } = sqlite.prepare("SELECT COUNT(*) AS n FROM takes").get() as { n: number };
  if (n === 0 && process.env.SEED_DEMO_TAKES !== "false") {
    const ins = sqlite.prepare(
      "INSERT INTO takes (body, spice, fire, skull, author_hash, created_at) VALUES (?, ?, ?, ?, 'seed', ?)",
    );
    const now = Date.now();
    SEED_TAKES.forEach(([body, spice], i) => ins.run(body, spice, 3 + i * 2, i, now - (i + 1) * 3_600_000));
  }

  g.__picnicDb = drizzle(sqlite, { schema });
  return g.__picnicDb;
}

export { schema };
