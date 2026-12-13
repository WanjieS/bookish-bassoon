/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EVENT CONFIG — the single source of truth for everything on the poster.
 *  Everything below is PLACEHOLDER content. Replace it with the real details
 *  from the official poster (date, venue, schedule, debate motions).
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const EVENT = {
  name: "CS Picnic & Debate",
  cohort: "Class of 2029",
  tagline: "Compile & Chill",
  // ISO strings in local event time (with offset) — used for the countdown.
  startsAt: "2026-12-16T12:00:00+03:00", // TODO: confirm start time from the poster
  endsAt: "2026-12-16T17:00:00+03:00",
  weekday: "WEDNESDAY",
  day: "16",
  month: "DECEMBER",
  dateLabel: "WED · 16 DEC 2026",
  timeLabel: "12:00 → 17:00",
  venue: "School Field",
  bring: ["A blanket (seriously — BYOB)", "Your loudest opinion", "Water & sunscreen"],
};

/**
 * Schedule log shown in the bento grid. Replace these lines with the prompts
 * from the official poster.
 */
export const SCHEDULE: [time: string, what: string][] = [
  ["12:00", "Gates open — spread your blankets"],
  ["12:30", "Motion 01 — Feminism for all"],
  ["13:30", "Motion 02 — An all-knowing, good God"],
  ["14:30", "Hot-take hour + open floor"],
  ["15:30", "Motion 03 — The right to die"],
  ["16:30", "Audience verdicts & awards"],
  ["17:00", "git push --force home"],
];

export type Debate = {
  id: string;
  code: string;
  motion: string;
  short: string;
  brief: string;
  prop: string;
  opp: string;
  format: string;
};

export const DEBATES: Debate[] = [
  {
    id: "feminism",
    code: "MOTION_01",
    motion: "This House believes everyone should be a feminist, men and women alike.",
    short: "Feminism for all",
    brief:
      "If feminism simply means equal rights and opportunities regardless of sex, can anyone reasonably opt out? Or has the label come to mean more than its dictionary definition?",
    prop: "Equality isn't a women's issue, it's everyone's. Rigid gender norms hurt men too, so backing feminism is just backing fairness, and the label matters because it names the problem.",
    opp: "Supporting equality doesn't require signing up to one movement. Feminism contains many competing ideologies, and no one should be obliged to adopt a label they don't fully agree with.",
    format: "Oxford-style · 3 v 3 · 4 min speeches",
  },
  {
    id: "god",
    code: "MOTION_02",
    motion:
      "This House believes the existence of a God who is both omniscient and good is contradictory, and therefore impossible.",
    short: "An all-knowing, good God",
    brief:
      "The problem of evil, formalised: a being who knows of every instance of suffering and is perfectly good would surely act. Is that a logical contradiction, or a gap in our understanding?",
    prop: "A God who knows about all suffering and is perfectly good would prevent it. Gratuitous suffering exists, so those properties can't coexist: the contradiction is built into the definition.",
    opp: "Limited minds can't rule out morally sufficient reasons for allowing suffering, such as free will, growth or goods we can't see. A tension is not a logical contradiction.",
    format: "Parliamentary · 2 v 2 · points of information allowed",
  },
  {
    id: "euthanasia",
    code: "MOTION_03",
    motion: "This House believes euthanasia is a human right and should be available to anyone who wants it.",
    short: "Right to die",
    brief:
      "Where do bodily autonomy and the right to life meet? Should the choice to end one's life with medical help belong to the individual alone, and if so, to anyone at all?",
    prop: "Autonomy over your own body and life is fundamental. Forcing people to endure suffering they've rejected violates their dignity, and a regulated, voluntary service protects people better than a ban.",
    opp: "‘Anyone who wants it’ includes people in temporary crisis, depression, or under pressure from family or cost. Vulnerable people need protection, and a right to die can quietly become a duty to die.",
    format: "Fishbowl · rotating seats · audience votes live",
  },
];

export const ROLES = ["debater", "heckler", "vibes"] as const;
export const ROLE_LABEL: Record<(typeof ROLES)[number], string> = {
  debater: "Debater",
  heckler: "Heckler / Audience",
  vibes: "Just Here for the Vibes",
};

export const SPICE = ["mild", "controversial", "kernel_panic"] as const;
export const SPICE_LABEL: Record<(typeof SPICE)[number], string> = {
  mild: "Mild",
  controversial: "Controversial",
  kernel_panic: "Kernel Panic",
};

export const TICKER = [
  "CS '29 // COMPILE & CHILL",
  "TABS VS SPACES: FINAL ROUND",
  "BRING A BLANKET, NOT A BUG",
  "BYOB: BRING YOUR OWN BLANKET",
  "HOT TAKES ARE LOAD-TESTED LIVE",
  "WED 16 DEC // SCHOOL FIELD",
  "NO MERGE CONFLICTS ON THE PICNIC MAT",
  "IT WORKS ON MY BLANKET",
];
