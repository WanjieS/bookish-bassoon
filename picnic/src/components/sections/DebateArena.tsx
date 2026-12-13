"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { RevealText } from "@/components/ui/Motion";
import { DEBATES } from "@/lib/event";

type Tally = { counts: Record<string, number>; mine: string | null };

function Dossier({ d, index, open, onToggle }: { d: (typeof DEBATES)[number]; index: number; open: boolean; onToggle: () => void }) {
  const panelId = `dossier-${d.id}`;
  return (
    <motion.li layout className="relative border-2 border-ink bg-paper shadow-hard">
      {/* folder tab */}
      <span aria-hidden className="absolute -top-[18px] left-4 border-2 border-b-0 border-ink bg-ochre px-3 font-mono text-[10px] font-bold uppercase leading-4">
        {d.code}
      </span>
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="group flex w-full items-start gap-4 p-5 text-left sm:p-6"
        >
          <span className="font-display text-5xl leading-none text-coral">{String(index + 1).padStart(2, "0")}</span>
          <span className="flex-1">
            <span className="block font-display text-2xl leading-tight sm:text-3xl">{d.motion}</span>
            <span className="mt-2 block font-mono text-[11px] uppercase text-ink/60">{d.format}</span>
          </span>
          <motion.span
            aria-hidden
            animate={{ rotate: open ? 45 : 0 }}
            className="grid size-9 shrink-0 place-items-center border-2 border-ink bg-paper font-mono text-xl group-hover:bg-ink group-hover:text-paper"
          >
            +
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-label={`Dossier: ${d.short}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t-2 border-dashed border-ink px-5 pb-6 pt-5 sm:px-6">
              <p className="max-w-2xl text-ink/80">{d.brief}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="border-2 border-ink bg-pine p-4 text-paper">
                  <p className="font-mono text-[10px] font-bold uppercase text-phosphor">Proposition // for</p>
                  <p className="mt-1.5 font-display text-xl leading-snug">&ldquo;{d.prop}&rdquo;</p>
                </div>
                <div className="border-2 border-ink bg-coral p-4 text-ink">
                  <p className="font-mono text-[10px] font-bold uppercase">Opposition // against</p>
                  <p className="mt-1.5 font-display text-xl leading-snug">&ldquo;{d.opp}&rdquo;</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

function HypeMeter() {
  const [tally, setTally] = useState<Tally | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/debates", { cache: "no-store" }).catch(() => null);
    if (r?.ok) setTally(await r.json());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch from an external source
    load();
    const id = setInterval(load, 10_000);
    return () => clearInterval(id);
  }, [load]);

  async function vote(id: string) {
    if (!tally || pending) return;
    setError(null);
    const prev = tally;
    // optimistic: move my vote
    const counts = { ...tally.counts };
    if (tally.mine) counts[tally.mine] = Math.max(0, counts[tally.mine] - 1);
    counts[id] = (counts[id] ?? 0) + 1;
    setTally({ counts, mine: id });
    setPending(id);
    const r = await fetch("/api/debates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ debateId: id }),
    }).catch(() => null);
    setPending(null);
    if (r?.ok) setTally(await r.json());
    else {
      setTally(prev);
      setError("Vote didn't land. Try again.");
    }
  }

  const total = tally ? Object.values(tally.counts).reduce((a, b) => a + b, 0) : 0;
  const ranked = [...DEBATES].sort((a, b) => (tally?.counts[b.id] ?? 0) - (tally?.counts[a.id] ?? 0));

  return (
    <div className="border-2 border-ink bg-ink p-5 text-paper shadow-hard sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs uppercase">
        <p>
          <span className="text-phosphor">●</span> live // which motion opens the show?
        </p>
        <p className="text-paper/60" aria-live="polite">
          {total} vote{total === 1 ? "" : "s"} cast{tally?.mine ? " · yours is in" : ""}
        </p>
      </div>
      <LayoutGroup>
        <ul className="mt-5 space-y-3">
          {ranked.map((d) => {
            const n = tally?.counts[d.id] ?? 0;
            const pct = total ? Math.round((n / total) * 100) : 0;
            const mine = tally?.mine === d.id;
            return (
              <motion.li layout key={d.id} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                <button
                  type="button"
                  onClick={() => vote(d.id)}
                  disabled={!tally || !!pending}
                  aria-pressed={mine}
                  aria-label={`Vote for ${d.short}. ${n} votes, ${pct} percent.${mine ? " Your current vote." : ""}`}
                  className={`group relative w-full overflow-hidden border-2 text-left transition-colors ${
                    mine ? "border-phosphor" : "border-paper/30 hover:border-paper"
                  }`}
                >
                  <motion.span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 ${mine ? "bg-phosphor/25" : "bg-paper/10"}`}
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  />
                  <span className="relative flex items-center gap-3 px-4 py-3 font-mono text-sm">
                    <span className="hidden w-24 shrink-0 text-[10px] text-paper/50 sm:block">{d.code}</span>
                    <span className="flex-1 font-bold">{d.short}</span>
                    <span className="tabular-nums text-phosphor">{pct}%</span>
                    <span className={`text-[10px] uppercase ${mine ? "text-phosphor" : "text-paper/40 group-hover:text-paper"}`}>
                      {mine ? "[x] voted" : "[ ] vote"}
                    </span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </LayoutGroup>
      {error && <p role="alert" className="mt-3 font-mono text-xs text-coral">{error}</p>}
      <p className="mt-4 font-mono text-[10px] uppercase text-paper/40">One vote per device. Change your mind any time — we won&apos;t judge (out loud).</p>
    </div>
  );
}

export default function DebateArena() {
  const [tab, setTab] = useState<"overview" | "hype">("overview");
  const [openId, setOpenId] = useState<string | null>(DEBATES[0].id);

  return (
    <section id="arena" aria-labelledby="arena-title" className="relative scroll-mt-14 border-y-2 border-ink bg-paper-2 py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 id="arena-title" className="font-display text-5xl leading-none sm:text-7xl">
            <span className="mb-3 block font-mono text-xs font-bold uppercase tracking-widest text-coral">02 / the debate arena</span>
            <RevealText text="Three motions." className="block" />
            <RevealText text="No easy answers." className="block italic" delay={0.15} />
          </h2>

          <div role="tablist" aria-label="Arena view" className="flex border-2 border-ink bg-paper font-mono text-xs font-bold uppercase shadow-hard-sm">
            {(
              [
                ["overview", "Motion overview"],
                ["hype", "Hype meter"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                role="tab"
                id={`tab-${k}`}
                aria-selected={tab === k}
                aria-controls={`panel-${k}`}
                onClick={() => setTab(k)}
                className={`relative px-4 py-2.5 ${k === "hype" ? "border-l-2 border-ink" : ""}`}
              >
                {tab === k && <motion.span layoutId="tab-pill" className="absolute inset-0 bg-ink" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className={`relative ${tab === k ? "text-paper" : ""}`}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tab === "overview" ? (
            <motion.ul
              key="overview"
              id="panel-overview"
              role="tabpanel"
              aria-labelledby="tab-overview"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 pt-3"
            >
              {DEBATES.map((d, i) => (
                <Dossier key={d.id} d={d} index={i} open={openId === d.id} onToggle={() => setOpenId(openId === d.id ? null : d.id)} />
              ))}
            </motion.ul>
          ) : (
            <motion.div
              key="hype"
              id="panel-hype"
              role="tabpanel"
              aria-labelledby="tab-hype"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
            >
              <HypeMeter />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
