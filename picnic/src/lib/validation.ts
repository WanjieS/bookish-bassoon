import { ROLES, SPICE } from "./event";

/** Shared by the client form and the API route so both enforce the same rules. */

export type RsvpInput = {
  name: string;
  contact: string;
  role: string;
};

export type FieldErrors = Partial<Record<"name" | "contact" | "role" | "form", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HANDLE = /^@[a-z0-9_.]{2,30}$/i;

export function validateRsvp(raw: unknown): { ok: true; data: RsvpInput } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const r = (raw ?? {}) as Record<string, unknown>;

  const name = typeof r.name === "string" ? r.name.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2) errors.name = "We need at least two characters to print on your pass.";
  else if (name.length > 60) errors.name = "Keep it under 60 characters — it has to fit on the pass.";

  const contact = typeof r.contact === "string" ? r.contact.trim().toLowerCase() : "";
  if (!EMAIL.test(contact) && !HANDLE.test(contact))
    errors.contact = "Use your university email (you@uni.edu) or a handle like @ada.";
  else if (contact.length > 120) errors.contact = "That's a very long address.";

  const role = typeof r.role === "string" ? r.role : "";
  if (!(ROLES as readonly string[]).includes(role)) errors.role = "Choose how you're showing up.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: { name, contact, role },
  };
}

export const TAKE_MAX = 280;

export function validateTake(raw: unknown): { ok: true; body: string; spice: string } | { ok: false; error: string } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const body = typeof r.body === "string" ? r.body.replace(/\s+/g, " ").trim() : "";
  const spice = typeof r.spice === "string" ? r.spice : "";
  if (body.length < 8) return { ok: false, error: "A hot take needs at least 8 characters." };
  if (body.length > TAKE_MAX) return { ok: false, error: `Max ${TAKE_MAX} characters.` };
  if (!(SPICE as readonly string[]).includes(spice)) return { ok: false, error: "Pick a spice level." };
  return { ok: true, body, spice };
}
