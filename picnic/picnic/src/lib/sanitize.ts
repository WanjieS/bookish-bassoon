/**
 * Lightweight moderation for anonymous hot takes. It is a first line of defence;
 * the admin moderation queue is the second. Extend BLOCKED as needed.
 */
const BLOCKED = [
  "fuck", "shit", "bitch", "cunt", "dick", "pussy", "bastard", "asshole", "slut", "whore",
  "nigger", "nigga", "faggot", "fag", "retard", "kys",
];

// Matches common obfuscations: f*ck, sh1t, b!tch …
const LEET: Record<string, string> = { a: "[a@4*]", e: "[e3*]", i: "[i1!*|]", o: "[o0*]", s: "[s$5*]", t: "[t7+]", u: "[u*v]" };
const PATTERNS = BLOCKED.map(
  (w) => new RegExp(`\\b${w.split("").map((c) => (LEET[c] ?? c) + "+").join("[\\W_]*")}\\b`, "gi"),
);

export type Moderation = { ok: true; text: string } | { ok: false; reason: string };

export function moderateTake(input: string): Moderation {
  let text = input.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]/g, "").trim();

  if (/(https?:\/\/|www\.|\.com\b|\.xyz\b|\.ru\b)/i.test(text)) return { ok: false, reason: "No links — the wall is for opinions, not ads." };
  if (/(.)\1{9,}/.test(text)) return { ok: false, reason: "That looks like keyboard mashing." };
  if (/@[a-z0-9_.]{2,}/i.test(text)) return { ok: false, reason: "Takes are anonymous — no @-mentioning classmates." };
  const letters = text.replace(/[^a-z]/gi, "");
  if (letters.length < 5) return { ok: false, reason: "Use some actual words." };
  if (letters.length > 20 && letters === letters.toUpperCase()) text = text.toLowerCase();

  let hits = 0;
  for (const re of PATTERNS) {
    text = text.replace(re, (m) => {
      hits++;
      return m[0] + "*".repeat(Math.max(m.length - 1, 2));
    });
  }
  if (hits > 2) return { ok: false, reason: "Spicy is good. Slurs and swearing walls are not." };
  return { ok: true, text };
}
