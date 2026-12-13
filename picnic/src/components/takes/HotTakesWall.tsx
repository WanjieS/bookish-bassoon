"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import TakeCard, { type TakeView } from "./TakeCard";
import Window from "@/components/ui/Window";
import { RevealText } from "@/components/ui/Motion";
import { SPICE, SPICE_LABEL } from "@/lib/event";
import { TAKE_MAX, validateTake } from "@/lib/validation";

type Sort = "newest" | "spiciest" | "top";
const SORTS: [Sort, string][] = [
  ["newest", "Newest"],
  ["spiciest", "Spiciest"],
  ["top", "Most upvoted"],
];
const COOLDOWN_KEY = "cs29_take_cooldown";
const COOLDOWN_MS = 45_000;
const SPICE_HINT: Record<string, string> = {
  mild: "Pleasant disagreement on the blanket.",
  controversial: "Someone will leave the blanket.",
  kernel_panic: "Unrecoverable. System halts.",
};

export default function HotTakesWall() {
  const [takes, setTakes] = useState<TakeView[] | null>(null);
  const [sort, setSort] = useState<Sort>("newest");
  const [body, setBody] = useState("");
  const [spice, setSpice] = useState<string>("controversial");
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const sortRef = useRef(sort);

  const load = useCallback(async (s: Sort = sortRef.current) => {
    const r = await fetch(`/api/takes?sort=${s}`, { cache: "no-store" }).catch(() => null);
    if (r?.ok && s === sortRef.current) setTakes((await r.json()).takes);
  }, []);

  useEffect(() => {
    sortRef.current = sort;
    load(sort);
  }, [sort, load]);

  // "Live" wall: poll while the tab is visible.
  useEffect(() => {
    const id = setInterval(() => !document.hidden && load(), 8000);
    return () => clearInterval(id);
  }, [load]);

  // Client-side rate limit countdown (server enforces its own too).
  useEffect(() => {
    const tick = () => setCooldown(Math.max(0, Math.ceil((Number(localStorage.getItem(COOLDOWN_KEY) || 0) - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    if (posting || cooldown > 0) return;
    const v = validateTake({ body, spice });
    if (!v.ok) return setError(v.error);
    setError(null);
    setPosting(true);

    const tempId = -Date.now();
    const optimistic: TakeView = { id: tempId, body: v.body, spice, fire: 0, skull: 0, starred: false, createdAt: Date.now(), mine: { fire: false, skull: false } };
    if (sort === "newest") setTakes((t) => [optimistic, ...(t ?? [])]);

    const r = await fetch("/api/takes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: v.body, spice }),
    }).catch(() => null);
    setPosting(false);
    const data = await r?.json().catch(() => ({}));

    if (r?.status === 201) {
      setTakes((t) => (sort === "newest" ? (t ?? []).map((x) => (x.id === tempId ? data.take : x)) : t));
      if (sort !== "newest") load();
      setBody("");
      localStorage.setItem(COOLDOWN_KEY, String(Date.now() + COOLDOWN_MS));
      setCooldown(COOLDOWN_MS / 1000);
      setFlash("Take deployed to production. No rollbacks.");
      setTimeout(() => setFlash(null), 3000);
    } else {
      setTakes((t) => (t ?? []).filter((x) => x.id !== tempId));
      setError(data?.error ?? "Couldn't post — check your connection.");
    }
  }

  async function react(id: number, kind: "fire" | "skull") {
    if (id < 0) return;
    const flip = (t: TakeView): TakeView => {
      const on = !t.mine?.[kind];
      return { ...t, [kind]: Math.max(0, t[kind] + (on ? 1 : -1)), mine: { fire: false, skull: false, ...t.mine, [kind]: on } };
    };
    setTakes((ts) => ts?.map((t) => (t.id === id ? flip(t) : t)) ?? ts);
    const r = await fetch(`/api/takes/${id}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind }),
    }).catch(() => null);
    if (r?.ok) {
      const d = await r.json();
      setTakes((ts) => ts?.map((t) => (t.id === id ? { ...t, fire: d.fire, skull: d.skull, mine: { fire: false, skull: false, ...t.mine, [kind]: d.active } } : t)) ?? ts);
    } else {
      setTakes((ts) => (r?.status === 404 ? ts?.filter((t) => t.id !== id) : ts?.map((t) => (t.id === id ? flip(t) : t))) ?? ts);
    }
  }

  const left = TAKE_MAX - body.length;
  const pct = Math.min(1, body.length / TAKE_MAX);

  return (
    <section id="wall" aria-labelledby="wall-title" className="relative scroll-mt-14 border-t-2 border-ink bg-paper-2 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 id="wall-title" className="font-display text-5xl leading-none sm:text-7xl">
            <span className="mb-3 block font-mono text-xs font-bold uppercase tracking-widest text-coral">04 / stdout</span>
            <RevealText text="The hot takes wall." />
          </h2>
          <p className="max-w-sm text-ink/75">
            Anonymous. Moderated. The best ones get read out — and argued over — live at the picnic.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
          {/* Composer */}
          <div className="lg:sticky lg:top-16 lg:self-start">
            <Window title="new_take.sh" accent="pine" bodyClassName="bg-ink p-5 text-paper">
              <form onSubmit={post} noValidate>
                <label htmlFor="take-body" className="font-mono text-[11px] font-bold uppercase text-phosphor">
                  $ echo &quot;your take&quot; &gt;&gt; /wall
                </label>
                <textarea
                  id="take-body"
                  rows={5}
                  value={body}
                  maxLength={TAKE_MAX}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Linked lists are just arrays with commitment issues."
                  aria-describedby="take-count"
                  className="mt-2 w-full resize-none border-2 border-paper/30 bg-ink p-3 font-mono text-sm leading-relaxed text-paper outline-none placeholder:text-paper/30 focus:border-phosphor"
                />
                <div className="mt-1 flex items-center justify-end gap-2 font-mono text-[11px]">
                  <svg viewBox="0 0 20 20" className="size-4 -rotate-90" aria-hidden>
                    <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
                    <circle
                      cx="10" cy="10" r="8" fill="none" strokeWidth="3"
                      stroke={left < 20 ? "#FF5436" : left < 60 ? "#F4B942" : "#39FF14"}
                      strokeDasharray={`${pct * 50.27} 50.27`}
                    />
                  </svg>
                  <span id="take-count" aria-live="polite" className={left < 20 ? "text-coral" : "text-paper/60"}>
                    {left} chars left
                  </span>
                </div>

                <fieldset className="mt-4">
                  <legend className="font-mono text-[11px] font-bold uppercase text-paper/70">Spice level</legend>
                  <div className="mt-2 grid grid-cols-3 border-2 border-paper/30">
                    {SPICE.map((s, i) => (
                      <label
                        key={s}
                        className={`cursor-pointer px-1 py-2 text-center font-mono text-[10px] font-bold uppercase leading-tight transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-coral ${
                          i ? "border-l-2 border-paper/30" : ""
                        } ${spice === s ? (s === "kernel_panic" ? "bg-coral text-ink" : s === "controversial" ? "bg-ochre text-ink" : "bg-paper text-ink") : "hover:bg-paper/10"}`}
                      >
                        <input type="radio" name="spice" value={s} checked={spice === s} onChange={() => setSpice(s)} className="sr-only" />
                        <span aria-hidden className="block text-sm">{s === "mild" ? "🌶" : s === "controversial" ? "🌶🌶" : "🌶🌶🌶"}</span>
                        {SPICE_LABEL[s]}
                      </label>
                    ))}
                  </div>
                  <p className="mt-1.5 font-mono text-[10px] text-paper/50">{SPICE_HINT[spice]}</p>
                </fieldset>

                {error && <p role="alert" className="mt-3 font-mono text-xs text-coral">! {error}</p>}
                {flash && <p role="status" className="mt-3 font-mono text-xs text-phosphor">✓ {flash}</p>}

                <button
                  type="submit"
                  disabled={posting || cooldown > 0 || body.trim().length < 8}
                  className="press mt-4 w-full border-2 border-paper bg-phosphor px-4 py-3 font-mono text-sm font-bold uppercase text-ink shadow-[4px_4px_0_0_#F5F2EB] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {posting ? "Deploying…" : cooldown > 0 ? `Cooling down · ${cooldown}s` : "Post anonymously ↵"}
                </button>
                <p className="mt-3 font-mono text-[10px] leading-relaxed text-paper/40">
                  No names, no @-mentions, no links. Slurs get filtered; organisers can remove anything.
                </p>
              </form>
            </Window>
          </div>

          {/* Wall */}
          <div>
            <div role="radiogroup" aria-label="Sort hot takes" className="mb-6 flex flex-wrap gap-2 font-mono text-xs font-bold uppercase">
              {SORTS.map(([k, label]) => (
                <button
                  key={k}
                  role="radio"
                  aria-checked={sort === k}
                  onClick={() => setSort(k)}
                  className={`press border-2 border-ink px-3 py-2 shadow-hard-sm ${sort === k ? "bg-ink text-paper" : "bg-paper"}`}
                >
                  {label}
                </button>
              ))}
              <span className="ml-auto flex items-center gap-2 self-center text-[10px] text-ink/60">
                <span className="size-2 animate-blink rounded-full bg-coral" aria-hidden /> live · {takes?.length ?? 0} takes
              </span>
            </div>

            {takes === null ? (
              <div className="columns-1 gap-5 sm:columns-2 xl:columns-3" aria-busy="true" aria-label="Loading hot takes">
                {[120, 160, 100, 140, 110, 150].map((h, i) => (
                  <div key={i} className="mb-5 animate-pulse border-2 border-ink/20 bg-paper" style={{ height: h }} />
                ))}
              </div>
            ) : takes.length === 0 ? (
              <p className="border-2 border-dashed border-ink p-10 text-center font-mono text-sm">
                stdout is empty. Be the first to start a fight.
              </p>
            ) : (
              <motion.div layout className="columns-1 gap-5 pt-3 sm:columns-2 xl:columns-3">
                <AnimatePresence initial={false}>
                  {takes.map((t) => (
                    <TakeCard key={t.id} take={t} onReact={(k) => react(t.id, k)} />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
