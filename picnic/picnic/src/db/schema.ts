import { sqliteTable, text, integer, uniqueIndex, index } from "drizzle-orm/sqlite-core";

export const rsvps = sqliteTable(
  "rsvps",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    contact: text("contact").notNull(), // university email or @handle, lowercased
    role: text("role").notNull(),
    passId: text("pass_id").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("rsvps_contact_uq").on(t.contact), uniqueIndex("rsvps_pass_uq").on(t.passId)],
);

export const takes = sqliteTable(
  "takes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    body: text("body").notNull(),
    spice: text("spice").notNull(), // mild | controversial | kernel_panic
    fire: integer("fire").notNull().default(0),
    skull: integer("skull").notNull().default(0),
    starred: integer("starred", { mode: "boolean" }).notNull().default(false),
    authorHash: text("author_hash").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("takes_created_idx").on(t.createdAt)],
);

export const takeReactions = sqliteTable(
  "take_reactions",
  {
    takeId: integer("take_id").notNull(),
    voterId: text("voter_id").notNull(),
    kind: text("kind").notNull(), // fire | skull
  },
  (t) => [uniqueIndex("reactions_uq").on(t.takeId, t.voterId, t.kind)],
);

export const debateVotes = sqliteTable(
  "debate_votes",
  {
    voterId: text("voter_id").primaryKey(),
    debateId: text("debate_id").notNull(),
    createdAt: integer("created_at").notNull(),
  },
);

export type Rsvp = typeof rsvps.$inferSelect;
export type Take = typeof takes.$inferSelect;
