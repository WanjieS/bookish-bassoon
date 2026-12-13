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
  ["12:30", "Motion 01 — AI copilots"],
  ["13:30", "Motion 02 — Tabs vs spaces"],
  ["14:30", "Lightning rounds + hot-take hour"],
  ["15:30", "Motion 03 & 04 — open floor"],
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
    id: "copilots",
    code: "MOTION_01",
    motion: "This House believes AI copilots are making CS students worse programmers.",
    short: "AI copilots",
    brief:
      "Autocomplete wrote half your last assignment. Is that leverage, or are we outsourcing the part of the brain that was supposed to grow?",
    prop: "Struggle is the curriculum. Skip it and you skip the learning.",
    opp: "Calculators didn't kill maths. Tools move the ceiling up, not the floor down.",
    format: "Oxford-style · 3 v 3 · 4 min speeches",
  },
  {
    id: "tabs",
    code: "MOTION_02",
    motion: "This House believes tabs are morally superior to spaces.",
    short: "Tabs vs spaces",
    brief:
      "One character, adjustable width, accessible by default — or the chaos agent that breaks every diff? Settle it on the grass.",
    prop: "Semantic indentation. Let each reader choose their width.",
    opp: "Consistency is kindness. What you see is what everyone sees.",
    format: "Lightning round · 2 v 2 · 90 sec rebuttals",
  },
  {
    id: "js-backend",
    code: "MOTION_03",
    motion: "This House would ban JavaScript from the backend.",
    short: "JS on the server",
    brief:
      "One language everywhere sounds efficient until `undefined is not a function` takes down production at 3am.",
    prop: "Types, threads and sanity belong on the server.",
    opp: "Ship fast, share code, hire anyone. The ecosystem won.",
    format: "Parliamentary · 2 v 2 · open floor heckles",
  },
  {
    id: "theory",
    code: "MOTION_04",
    motion: "This House believes a CS degree should be maths first, projects second.",
    short: "Theory > projects",
    brief:
      "Proofs and complexity theory, or portfolios and hackathons? What should four years actually buy you?",
    prop: "Frameworks expire. Fundamentals compound.",
    opp: "You learn to build by building. Ship something.",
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
