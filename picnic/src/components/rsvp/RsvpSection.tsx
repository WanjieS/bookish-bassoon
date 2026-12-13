"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import BoardingPass, { downloadPass, type PassData } from "./BoardingPass";
import Window from "@/components/ui/Window";
import { RevealText } from "@/components/ui/Motion";
import { EVENT, ROLES, ROLE_LABEL } from "@/lib/event";
import { validateRsvp, type FieldErrors } from "@/lib/validation";

const STORE_KEY = "cs29_picnic_pass";
type Stored = PassData & { contact: string };

const ROLE_BLURB: Record<string, string> = {
  debater: "You want the mic.",
  heckler: "You want to watch the mic.",
  vibes: "You want the sunshine and the chaos.",
};

export default function RsvpSection() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [pass, setPass] = useState<Stored | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inflight = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const passHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem(STORE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage after mount
      if (s) setPass(JSON.parse(s));
    } catch {}
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (inflight.current) return; // duplicate-submission guard (double-tap, Enter spam)
    const v = validateRsvp({ name, contact, role });
    if (!v.ok) {
      setErrors(v.errors);
      const first = Object.keys(v.errors)[0];
      document.getElementById(`rsvp-${first}`)?.focus();
      return;
    }
    setErrors({});
    setNotice(null);
    inflight.current = true;
    setSubmitting(true);

    // Optimistic: start printing the pass immediately with a scrambling id.
    const optimistic: Stored = { name: v.data.name, passId: null, role: v.data.role, contact: v.data.contact };
    setPass(optimistic);
    setTimeout(() => passHeading.current?.focus(), 50);

    try {
      const r = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v.data),
      });
      const data = await r.json().catch(() => ({}));
      if (r.status === 201) {
        const final: Stored = { ...data.pass, contact: v.data.contact };
        setPass(final);
        localStorage.setItem(STORE_KEY, JSON.stringify(final));
        return;
      }
      // rollback
      setPass(null);
      if (r.status === 409) {
        const prev = JSON.parse(localStorage.getItem(STORE_KEY) || "null") as Stored | null;
        if (prev?.contact === v.data.contact) setPass(prev);
        else setErrors({ contact: data.error ?? "Already registered." });
      } else if (r.status === 422 && data.errors) setErrors(data.errors);
      else setErrors({ form: data.error ?? "Something went wrong. Try again." });
    } catch {
      setPass(null);
      setErrors({ form: "Network error — are you on the picnic Wi-Fi?" });
    } finally {
      inflight.current = false;
      setSubmitting(false);
    }
  }

  async function onDownload() {
    if (!svgRef.current || !pass?.passId) return;
    await downloadPass(svgRef.current, `cs29-picnic-pass-${pass.passId}.png`);
  }

  async function onShare() {
    if (!pass?.passId) return;
    const text = `I'm boarding the ${EVENT.name} (${EVENT.dateLabel}). Pass ${pass.passId} — get yours:`;
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ title: "CS '29 Picnic Pass", text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setNotice("Invite link copied to clipboard.");
      }
    } catch {}
  }

  function reset() {
    localStorage.removeItem(STORE_KEY);
    setPass(null);
    setName("");
    setContact("");
    setRole("");
  }

  const fieldErr = (k: keyof FieldErrors) =>
    errors[k] ? (
      <p id={`rsvp-${k}-err`} role="alert" className="mt-1.5 font-mono text-[11px] text-coral">
        ! {errors[k]}
      </p>
    ) : null;

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="mx-auto max-w-7xl scroll-mt-14 px-4 py-20 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 id="rsvp-title" className="font-display text-5xl leading-none sm:text-7xl">
            <span className="mb-3 block font-mono text-xs font-bold uppercase tracking-widest text-coral">03 / check-in</span>
            <RevealText text="Get on the manifest." />
          </h2>
          <p className="mt-6 max-w-sm text-ink/75">
            Thirty seconds, three fields. You&apos;ll get a boarding pass you can save or flash on the field.
          </p>
          <ul className="mt-6 space-y-2 font-mono text-xs uppercase text-ink/70">
            <li>→ One pass per human</li>
            <li className="font-bold text-coral">→ Bring a blanket — there&apos;s no seating</li>
            <li>→ Free. Obviously.</li>
            <li>→ Plus-ones: bring a rubber duck</li>
          </ul>
        </div>

        <div className="relative">
          <AnimatePresence mode="wait">
            {!pass ? (
              <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40, scale: 0.98 }}>
                <Window title="rsvp.form" accent="coral" bodyClassName="p-5 sm:p-7">
                  <form onSubmit={submit} noValidate className="space-y-6" aria-describedby={errors.form ? "rsvp-form-err" : undefined}>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="rsvp-name" className="font-mono text-[11px] font-bold uppercase">Full name</label>
                        <input
                          id="rsvp-name"
                          autoComplete="name"
                          value={name}
                          maxLength={60}
                          onChange={(e) => setName(e.target.value)}
                          aria-invalid={!!errors.name}
                          aria-describedby={errors.name ? "rsvp-name-err" : undefined}
                          placeholder="Ada Lovelace"
                          className="mt-1.5 w-full border-2 border-ink bg-paper px-3 py-3 text-base outline-none placeholder:text-ink/30 focus:bg-white focus:shadow-hard-sm aria-[invalid=true]:border-coral"
                        />
                        {fieldErr("name")}
                      </div>
                      <div>
                        <label htmlFor="rsvp-contact" className="font-mono text-[11px] font-bold uppercase">Uni email or @handle</label>
                        <input
                          id="rsvp-contact"
                          inputMode="email"
                          autoComplete="email"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={contact}
                          maxLength={120}
                          onChange={(e) => setContact(e.target.value)}
                          aria-invalid={!!errors.contact}
                          aria-describedby={errors.contact ? "rsvp-contact-err" : undefined}
                          placeholder="ada@uni.edu"
                          className="mt-1.5 w-full border-2 border-ink bg-paper px-3 py-3 font-mono text-base outline-none placeholder:text-ink/30 focus:bg-white focus:shadow-hard-sm aria-[invalid=true]:border-coral"
                        />
                        {fieldErr("contact")}
                      </div>
                    </div>

                    <fieldset aria-describedby={errors.role ? "rsvp-role-err" : undefined}>
                      <legend id="rsvp-role" tabIndex={-1} className="font-mono text-[11px] font-bold uppercase">How are you showing up?</legend>
                      <div className="mt-2 grid gap-2 sm:grid-cols-3">
                        {ROLES.map((r) => (
                          <label
                            key={r}
                            className={`press cursor-pointer border-2 border-ink p-3 shadow-hard-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-dashed has-[:focus-visible]:outline-coral ${
                              role === r ? "bg-ochre" : "bg-paper"
                            }`}
                          >
                            <input type="radio" name="role" value={r} className="sr-only" checked={role === r} onChange={() => setRole(r)} />
                            <span className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                              <span aria-hidden className="grid size-4 place-items-center rounded-full border-2 border-ink">
                                {role === r && <span className="size-1.5 rounded-full bg-ink" />}
                              </span>
                              {ROLE_LABEL[r]}
                            </span>
                            <span className="mt-1 block text-xs text-ink/60">{ROLE_BLURB[r]}</span>
                          </label>
                        ))}
                      </div>
                      {fieldErr("role")}
                    </fieldset>

                    {errors.form && (
                      <p id="rsvp-form-err" role="alert" className="border-2 border-coral bg-coral/10 p-3 font-mono text-xs">
                        {errors.form}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="press flex w-full items-center justify-between border-2 border-ink bg-ink px-5 py-4 font-mono text-sm font-bold uppercase tracking-wider text-paper shadow-hard disabled:cursor-wait disabled:opacity-70"
                    >
                      <span>{submitting ? "Compiling pass…" : "Generate my boarding pass"}</span>
                      <span aria-hidden className="text-phosphor">{submitting ? "⧗" : "↵"}</span>
                    </button>
                  </form>
                </Window>
              </motion.div>
            ) : (
              <motion.div key="pass" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                <h3 ref={passHeading} tabIndex={-1} className="font-mono text-xs font-bold uppercase outline-none" aria-live="polite">
                  {pass.passId ? (
                    <>
                      <span className="text-pine">✓</span> Pass compiled with 1 warning: bring a blanket. See you on the field, {pass.name.split(" ")[0]}.
                    </>
                  ) : (
                    <>Printing your pass…</>
                  )}
                </h3>

                {/* printer slot */}
                <div className="relative">
                  <div aria-hidden className="relative z-10 h-4 border-2 border-ink bg-ink shadow-hard-sm">
                    <div className="mx-auto mt-[3px] h-1 w-[92%] rounded-full bg-paper/20" />
                  </div>
                  <div className="-mt-2 overflow-hidden px-[2%] pb-3">
                    <motion.div
                      initial={{ y: "-100%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}
                      className="drop-shadow-[6px_6px_0_#121212]"
                    >
                      <BoardingPass ref={svgRef} pass={pass} />
                    </motion.div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 font-mono text-xs font-bold uppercase">
                  <button type="button" disabled={!pass.passId} onClick={onDownload} className="press border-2 border-ink bg-coral px-4 py-3 text-paper shadow-hard-sm disabled:opacity-50">
                    ↓ Download PNG
                  </button>
                  <button type="button" disabled={!pass.passId} onClick={onShare} className="press border-2 border-ink bg-paper px-4 py-3 shadow-hard-sm disabled:opacity-50">
                    ↗ Share invite
                  </button>
                  <button type="button" onClick={reset} className="px-2 py-3 underline decoration-2 underline-offset-4 hover:text-coral">
                    Register someone else
                  </button>
                </div>
                {notice && <p role="status" className="font-mono text-xs text-pine">{notice}</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
